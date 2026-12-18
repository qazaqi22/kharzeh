const express = require('express');
const crypto = require('node:crypto');
const { promisify } = require('node:util');
const db = require('./db');
const images = require('./images');
const scrypt = promisify(crypto.scrypt);
const router = express.Router();
const hash = async (p, salt = crypto.randomBytes(16).toString('hex')) => salt + ':' + (await scrypt(p,salt,64)).toString('hex');
const digest = t => crypto.createHash('sha256').update(t).digest('hex');
const fail = (status,message) => Object.assign(new Error(message),{status});
const text = (v,max=255) => typeof v === 'string' ? v.trim().slice(0,max) : '';
async function init(){
 await require("./admin-extra").init();
 await db.query(`CREATE TABLE IF NOT EXISTS shop_users (id INT AUTO_INCREMENT PRIMARY KEY,name VARCHAR(120) NOT NULL,email VARCHAR(254) UNIQUE NOT NULL,password_hash VARCHAR(200) NOT NULL,role ENUM('customer','admin') NOT NULL DEFAULT 'customer')`);
 await db.query(`CREATE TABLE IF NOT EXISTS shop_sessions (token CHAR(64) PRIMARY KEY,user_id INT NOT NULL,expires DATETIME NOT NULL,FOREIGN KEY(user_id) REFERENCES shop_users(id) ON DELETE CASCADE)`);
 await db.query(`CREATE TABLE IF NOT EXISTS shop_orders (id INT AUTO_INCREMENT PRIMARY KEY,user_id INT NOT NULL,total DECIMAL(12,2) NOT NULL,address VARCHAR(500) NOT NULL,phone VARCHAR(50) NOT NULL,status VARCHAR(30) NOT NULL DEFAULT 'Pending',created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(user_id) REFERENCES shop_users(id))`);
 await db.query(`CREATE TABLE IF NOT EXISTS shop_order_items (id INT AUTO_INCREMENT PRIMARY KEY,order_id INT NOT NULL,product_id VARCHAR(100) NOT NULL,name VARCHAR(255) NOT NULL,quantity INT NOT NULL,unit_price DECIMAL(12,2) NOT NULL,FOREIGN KEY(order_id) REFERENCES shop_orders(id))`);
 await db.query(`CREATE TABLE IF NOT EXISTS shop_categories (name VARCHAR(190) PRIMARY KEY)`);
 await db.query(`CREATE TABLE IF NOT EXISTS shop_hidden_products (product_id VARCHAR(100) PRIMARY KEY)`);
 await db.query(`INSERT IGNORE INTO shop_categories SELECT DISTINCT category FROM products WHERE category IS NOT NULL AND category <> ''`);
 await db.query(`CREATE TABLE IF NOT EXISTS shop_favorites (user_id INT NOT NULL, product_id VARCHAR(100) NOT NULL, PRIMARY KEY(user_id,product_id), FOREIGN KEY(user_id) REFERENCES shop_users(id) ON DELETE CASCADE)`);
 await db.query(`CREATE TABLE IF NOT EXISTS shop_designs (id INT AUTO_INCREMENT PRIMARY KEY,user_id INT NOT NULL,design JSON NOT NULL,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(user_id) REFERENCES shop_users(id) ON DELETE CASCADE)`);
 await db.query(`CREATE TABLE IF NOT EXISTS shop_notifications (id INT AUTO_INCREMENT PRIMARY KEY,user_id INT NOT NULL,order_id INT NOT NULL,status VARCHAR(30) NOT NULL,seen BOOLEAN DEFAULT FALSE,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(user_id) REFERENCES shop_users(id) ON DELETE CASCADE)`);
 await db.query(`CREATE TABLE IF NOT EXISTS shop_addresses (user_id INT PRIMARY KEY,address VARCHAR(500) NOT NULL,phone VARCHAR(50) NOT NULL,FOREIGN KEY(user_id) REFERENCES shop_users(id) ON DELETE CASCADE)`);
 await db.query(`CREATE TABLE IF NOT EXISTS shop_email_codes (user_id INT NOT NULL,purpose VARCHAR(20) NOT NULL,code_hash CHAR(64) NOT NULL,expires DATETIME NOT NULL,attempts INT DEFAULT 0,PRIMARY KEY(user_id,purpose),FOREIGN KEY(user_id) REFERENCES shop_users(id) ON DELETE CASCADE)`);
 await db.query(`CREATE TABLE IF NOT EXISTS shop_verified_emails (user_id INT PRIMARY KEY,verified_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(user_id) REFERENCES shop_users(id) ON DELETE CASCADE)`);
 const email = text(process.env.ADMIN_EMAIL).toLowerCase(), password=process.env.ADMIN_PASSWORD;
 if(email && password){if(password.length<12) throw Error('ADMIN_PASSWORD must be at least 12 characters'); await db.execute('INSERT IGNORE INTO shop_users(name,email,password_hash,role) VALUES (?,?,?,\'admin\')',['Admin',email,await hash(password)]); const [[u]]=await db.execute('SELECT role FROM shop_users WHERE email=?',[email]); if(u.role!=='admin') throw Error('ADMIN_EMAIL already belongs to a customer');}
}
const cookie = req => (req.headers.cookie||'').match(/(?:^|;\s*)gharzeh_session=([a-f0-9]{64})(?:;|$)/)?.[1];
async function auth(req,res,next){try{const token=cookie(req); if(!token) throw fail(401,'Please sign in'); const [[u]]=await db.execute('SELECT u.id,u.name,u.email,u.role FROM shop_users u JOIN shop_sessions s ON s.user_id=u.id WHERE s.token=? AND s.expires>NOW()',[digest(token)]); if(!u) throw fail(401,'Please sign in'); req.user=u; next();}catch(e){next(e)}}
function admin(req,res,next){if(req.user.role!=='admin') return next(fail(403,'Admin only'));next()}
const cookieOptions={httpOnly:true,sameSite:'lax',secure:process.env.COOKIE_SECURE==='true',path:'/'};
async function session(res,u){const token=crypto.randomBytes(32).toString('hex');await db.execute('INSERT INTO shop_sessions VALUES (?,?,DATE_ADD(NOW(),INTERVAL 7 DAY))',[digest(token),u.id]);res.cookie('gharzeh_session',token,{...cookieOptions,maxAge:604800000});res.json({id:u.id,name:u.name,email:u.email,role:u.role});}
const attempts=new Map();function limit(req,res,next){const now=Date.now();for(const [k,v] of attempts) if(v.until<now) attempts.delete(k);const k=req.ip;const v=attempts.get(k)||{count:0,until:now+600000};v.count++;attempts.set(k,v);if(v.count>20)return next(fail(429,'Try again later'));next()}
router.post('/register',limit,async(req,res)=>{const name=text(req.body.name,120),email=text(req.body.email,254).toLowerCase(),p=req.body.password;if(!name||!/^\S+@\S+\.\S+$/.test(email)||typeof p!=='string'||p.length<8||p.length>128)throw fail(400,'Invalid name, email or password (8–128 characters)');try{const [r]=await db.execute('INSERT INTO shop_users(name,email,password_hash) VALUES (?,?,?)',[name,email,await hash(p)]);await session(res,{id:r.insertId,name,email,role:'customer'});}catch(e){if(e.code==='ER_DUP_ENTRY')throw fail(409,'Email already registered');throw e}});
router.post('/login',limit,async(req,res)=>{const p=req.body.password;if(typeof p!=='string'||p.length>128)throw fail(400,'Invalid credentials');const [[u]]=await db.execute('SELECT * FROM shop_users WHERE email=?',[text(req.body.email).toLowerCase()]);const stored=u?.password_hash||'00000000000000000000000000000000:'+ '0'.repeat(128);const actual=await hash(p,stored.split(':')[0]);if(!crypto.timingSafeEqual(Buffer.from(actual),Buffer.from(stored))||!u)throw fail(401,'Invalid credentials');await session(res,u)});
router.get('/me',auth,(req,res)=>res.json(req.user));
router.post('/logout',async(req,res)=>{if(cookie(req))await db.execute('DELETE FROM shop_sessions WHERE token=?',[digest(cookie(req))]);res.clearCookie('gharzeh_session',cookieOptions).json({ok:true})});
router.get('/favorites',auth,async(q,r)=>{const [rows]=await db.execute('SELECT product_id FROM shop_favorites WHERE user_id=?',[q.user.id]);r.json(rows.map(x=>x.product_id))});
router.put('/favorites/:id',auth,async(q,r)=>{const [[p]]=await db.execute('SELECT id FROM products WHERE id=? AND NOT EXISTS (SELECT 1 FROM shop_hidden_products WHERE product_id=CAST(products.id AS CHAR))',[q.params.id]);if(!p)throw fail(404,'Product unavailable');await db.execute('INSERT IGNORE INTO shop_favorites VALUES (?,?)',[q.user.id,String(p.id)]);r.json({ok:true})});
router.delete('/favorites/:id',auth,async(q,r)=>{await db.execute('DELETE FROM shop_favorites WHERE user_id=? AND product_id=?',[q.user.id,q.params.id]);r.json({ok:true})});
router.get('/categories',async(req,res)=>{const [r]=await db.query('SELECT name FROM shop_categories ORDER BY name');res.json(r)});
router.post('/orders',auth,async(req,res)=>{if(req.user.role!=='customer')throw fail(403,'Customer account required');const [[settings]]=await db.query('SELECT maintenance FROM shop_admin_settings WHERE id=1');if(settings.maintenance)throw fail(503,'Store under maintenance');const {items}=req.body,address=text(req.body.address,500),phone=text(req.body.phone,50);if(!address||!phone||!Array.isArray(items)||!items.length||items.length>50)throw fail(400,'Invalid order');const c=await db.getConnection();try{await c.beginTransaction();let total=0;const lines=[];for(const item of items){if(!Number.isInteger(item.quantity)||item.quantity<1||item.quantity>99)throw fail(400,'Invalid quantity');const [[p]]=await c.execute('SELECT id,name,price FROM products WHERE id=? AND NOT EXISTS (SELECT 1 FROM shop_hidden_products h WHERE h.product_id=CAST(products.id AS CHAR)) FOR UPDATE',[String(item.id)]);if(!p||p.price==null||Number(p.price)<=0)throw fail(400,'Product unavailable');total+=Math.round(Number(p.price)*100)*item.quantity;lines.push([String(p.id),p.name,item.quantity,p.price]);}const [r]=await c.execute('INSERT INTO shop_orders(user_id,total,address,phone) VALUES (?,?,?,?)',[req.user.id,total/100,address,phone]);for(const line of lines)await c.execute('INSERT INTO shop_order_items(order_id,product_id,name,quantity,unit_price) VALUES (?,?,?,?,?)',[r.insertId,...line]);await c.commit();res.status(201).json({id:r.insertId});}catch(e){await c.rollback();throw e}finally{c.release()}});
async function orders(req,res,all){const [rows]=await db.execute('SELECT o.*,u.name customer,u.email FROM shop_orders o JOIN shop_users u ON u.id=o.user_id '+(all?'':'WHERE o.user_id=? ')+'ORDER BY o.id DESC',all?[]:[req.user.id]);for(const o of rows){[o.items]=await db.execute('SELECT * FROM shop_order_items WHERE order_id=?',[o.id]);}res.json(rows)}
router.get('/orders',auth,(q,r)=>orders(q,r,false));
router.get('/designs',auth,async(q,r)=>{const [rows]=await db.execute('SELECT id,design,created_at FROM shop_designs WHERE user_id=? ORDER BY id DESC',[q.user.id]);r.json(rows)});
router.post('/designs',auth,async(q,r)=>{const d=q.body.design;if(!d||typeof d!=='object'||Array.isArray(d)||JSON.stringify(d).length>50000)throw fail(400,'Invalid design');const [x]=await db.execute('INSERT INTO shop_designs(user_id,design) VALUES (?,?)',[q.user.id,JSON.stringify(d)]);r.json({id:x.insertId})});
router.delete('/designs/:id',auth,async(q,r)=>{await db.execute('DELETE FROM shop_designs WHERE id=? AND user_id=?',[q.params.id,q.user.id]);r.json({ok:true})});
router.get('/notifications',auth,async(q,r)=>{const [rows]=await db.execute('SELECT * FROM shop_notifications WHERE user_id=? ORDER BY id DESC LIMIT 100',[q.user.id]);r.json(rows)});
router.post('/notifications/read',auth,async(q,r)=>{await db.execute('UPDATE shop_notifications SET seen=TRUE WHERE user_id=?',[q.user.id]);r.json({ok:true})});
router.get('/address',auth,async(q,r)=>{const [[a]]=await db.execute('SELECT address,phone FROM shop_addresses WHERE user_id=?',[q.user.id]);r.json(a||null)});
router.put('/address',auth,async(q,r)=>{const a=text(q.body.address,500),p=text(q.body.phone,50);if(!a||!p)throw fail(400,'Address and phone required');await db.execute('INSERT INTO shop_addresses VALUES (?,?,?) ON DUPLICATE KEY UPDATE address=?,phone=?',[q.user.id,a,p,a,p]);r.json({ok:true})});
router.patch('/profile',auth,async(q,r)=>{const name=text(q.body.name,120);if(!name)throw fail(400,'Name required');await db.execute('UPDATE shop_users SET name=? WHERE id=?',[name,q.user.id]);r.json({ok:true})});
router.post('/password',auth,limit,async(q,r)=>{const {current,password}=q.body;if(typeof current!=='string'||current.length>128||typeof password!=='string'||password.length<8||password.length>128)throw fail(400,'Invalid password');const [[u]]=await db.execute('SELECT password_hash FROM shop_users WHERE id=?',[q.user.id]);const actual=await hash(current,u.password_hash.split(':')[0]);if(!crypto.timingSafeEqual(Buffer.from(actual),Buffer.from(u.password_hash)))throw fail(400,'Incorrect current password');const c=await db.getConnection();try{await c.beginTransaction();await c.execute('UPDATE shop_users SET password_hash=? WHERE id=?',[await hash(password),q.user.id]);await c.execute('DELETE FROM shop_sessions WHERE user_id=?',[q.user.id]);await c.commit()}catch(e){await c.rollback();throw e}finally{c.release()}r.clearCookie('gharzeh_session',cookieOptions).json({ok:true})});
function mailer(){if(!process.env.SMTP_HOST||!process.env.SMTP_FROM||!process.env.OTP_SECRET||process.env.OTP_SECRET.length<32)throw fail(503,'Email service not configured');return require('nodemailer').createTransport({host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT||587),secure:process.env.SMTP_SECURE==='true',auth:process.env.SMTP_USER?{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}:undefined,requireTLS:process.env.SMTP_SECURE!=='true'});}
const codeHash=(id,purpose,code)=>crypto.createHmac('sha256',process.env.OTP_SECRET).update(`${id}:${purpose}:${code}`).digest('hex');
async function sendCode(u,purpose,transport){const code=String(crypto.randomInt(100000,1000000));await db.execute('INSERT INTO shop_email_codes(user_id,purpose,code_hash,expires,attempts) VALUES (?,?,?,DATE_ADD(NOW(),INTERVAL 10 MINUTE),0) ON DUPLICATE KEY UPDATE code_hash=VALUES(code_hash),expires=VALUES(expires),attempts=0',[u.id,purpose,codeHash(u.id,purpose,code)]);await transport.sendMail({from:process.env.SMTP_FROM,to:u.email,subject:'Aryam verification code',text:`Your Aryam code: ${code}. Expires in 10 minutes.`});}
async function consumeCode(c,id,purpose,code){const [[row]]=await c.execute('SELECT code_hash,attempts,expires>NOW() valid FROM shop_email_codes WHERE user_id=? AND purpose=? FOR UPDATE',[id,purpose]);if(!row||!row.valid||row.attempts>=5)return false;await c.execute('UPDATE shop_email_codes SET attempts=attempts+1 WHERE user_id=? AND purpose=?',[id,purpose]);if(!/^\d{6}$/.test(String(code))||row.code_hash!==codeHash(id,purpose,String(code)))return false;await c.execute('DELETE FROM shop_email_codes WHERE user_id=? AND purpose=?',[id,purpose]);return true;}
async function redeem(id,purpose,code,action){mailer();const c=await db.getConnection();try{await c.beginTransaction();const ok=await consumeCode(c,id,purpose,code);if(ok)await action(c);await c.commit();if(!ok)throw fail(400,'Invalid or expired code');}catch(e){await c.rollback();throw e}finally{c.release()}}
router.get('/email-status',auth,async(q,r)=>{const [[v]]=await db.execute('SELECT user_id FROM shop_verified_emails WHERE user_id=?',[q.user.id]);r.json({verified:!!v})});
router.post('/verify/send',auth,limit,async(q,r)=>{await sendCode(q.user,'verify',mailer());r.json({ok:true})});
router.post('/verify/confirm',auth,limit,async(q,r)=>{await redeem(q.user.id,'verify',q.body.code,c=>c.execute('INSERT IGNORE INTO shop_verified_emails(user_id) VALUES (?)',[q.user.id]));r.json({ok:true})});
router.post('/reset/send',limit,async(q,r)=>{const transport=mailer();const [[u]]=await db.execute('SELECT id,email FROM shop_users WHERE email=?',[text(q.body.email,254).toLowerCase()]);if(u)await sendCode(u,'reset',transport);r.json({ok:true})});
router.post('/reset/confirm',limit,async(q,r)=>{const p=q.body.password;if(typeof p!=='string'||p.length<8||p.length>128)throw fail(400,'Invalid password');const [[u]]=await db.execute('SELECT id FROM shop_users WHERE email=?',[text(q.body.email,254).toLowerCase()]);if(!u)throw fail(400,'Invalid or expired code');await redeem(u.id,'reset',q.body.code,async c=>{await c.execute('UPDATE shop_users SET password_hash=? WHERE id=?',[await hash(p),u.id]);await c.execute('DELETE FROM shop_sessions WHERE user_id=?',[u.id])});r.json({ok:true})});
router.use('/admin',auth,admin);
require('./admin-extra').mount(router);
router.get('/admin/orders',(q,r)=>orders(q,r,true));
router.patch('/admin/orders/:id',async(q,r)=>{if(!['Pending','Confirmed','Processing','Shipped','Delivered','Cancelled'].includes(q.body.status))throw fail(400,'Invalid status');const c=await db.getConnection();try{await c.beginTransaction();const [[o]]=await c.execute('SELECT user_id,status FROM shop_orders WHERE id=? FOR UPDATE',[q.params.id]);if(!o)throw fail(404,'Order not found');if(o.status!==q.body.status){await c.execute('UPDATE shop_orders SET status=? WHERE id=?',[q.body.status,q.params.id]);await c.execute('INSERT INTO shop_notifications(user_id,order_id,status) VALUES (?,?,?)',[o.user_id,q.params.id,q.body.status])}await c.commit()}catch(e){await c.rollback();throw e}finally{c.release()}r.json({ok:true})});
router.post('/admin/categories',async(q,r)=>{const name=text(q.body.name,190);if(!name)throw fail(400,'Category required');await db.execute('INSERT IGNORE INTO shop_categories VALUES (?)',[name]);r.json({ok:true})});
router.delete('/admin/categories/:name',async(q,r)=>{const [[p]]=await db.execute('SELECT COUNT(*) n FROM products WHERE category=?',[q.params.name]);if(p.n)throw fail(409,'Move products to another category first');await db.execute('DELETE FROM shop_categories WHERE name=?',[q.params.name]);r.json({ok:true})});
router.get('/admin/products',async(q,r)=>{const [p]=await db.query('SELECT p.*, EXISTS(SELECT 1 FROM shop_hidden_products h WHERE h.product_id=CAST(p.id AS CHAR)) hidden FROM products p ORDER BY sort_order');r.json(p)});
const fields=['name','name_ar','price','image','color','fabric','category','description','description_ar','detail','detail_ar','sort_order'];
async function productValues(b){const price=Number(b.price),sort=Number(b.sort_order||0);if(!text(b.name)||!text(b.name_ar)||!text(b.image)||!Number.isFinite(price)||price<=0||price>99999999||!Number.isInteger(sort))throw fail(400,'Invalid product');const [[cat]]=await db.execute('SELECT name FROM shop_categories WHERE name=?',[text(b.category,190)]);if(!cat)throw fail(400,'Choose a category');return fields.map(k=>k==='price'?price:k==='sort_order'?sort:text(b[k],['description','description_ar','detail','detail_ar'].includes(k)?5000:255))}
const productJson=express.json({limit:'8mb'});
async function saveProduct(q,r,editing){
 const body={...q.body}; let uploaded;
 if(body.imageData){ uploaded=await images.save(body.imageData); body.image=uploaded; }
 try {
   const values=await productValues(body);
   if(editing){
     const [[existing]]=await db.execute('SELECT id FROM products WHERE id=?',[q.params.id]);
     if(!existing)throw fail(404,'Product not found');
     await db.execute('UPDATE products SET '+fields.map(k=>k+'=?').join(',')+' WHERE id=?',[...values,q.params.id]);
   }else await db.execute('INSERT INTO products (id,'+fields.join(',')+') VALUES (?,'+fields.map(()=>'?').join(',')+')',[require('crypto').randomUUID(),...values]);
 }catch(e){if(uploaded)await images.discard(uploaded);throw e;}
 r.json({ok:true,image:body.image});
}
router.post('/admin/products',productJson,(q,r)=>saveProduct(q,r,false));
router.patch('/admin/products/:id',productJson,(q,r)=>saveProduct(q,r,true));
router.delete('/admin/products/:id',async(q,r)=>{await db.execute('INSERT IGNORE INTO shop_hidden_products VALUES (?)',[q.params.id]);r.json({ok:true})});
router.delete('/admin/products/:id/permanent',async(q,r)=>{
 const c=await db.getConnection();
 try {
  await c.beginTransaction();
  const [[p]]=await c.execute('SELECT id FROM products WHERE id=? FOR UPDATE',[q.params.id]);
  if(!p)throw fail(404,'Product not found');
  for(const table of ['shop_hidden_products','shop_favorites','shop_inventory']) await c.execute('DELETE FROM '+table+' WHERE product_id=?',[String(p.id)]);
  await c.execute('DELETE FROM products WHERE id=?',[p.id]);
  await c.commit();r.json({ok:true});
 }catch(e){await c.rollback();if(e.code==='ER_ROW_IS_REFERENCED_2')throw fail(409,'Product is referenced by other records; hide it instead');throw e;}finally{c.release();}
});
router.post('/admin/products/:id/restore',async(q,r)=>{await db.execute('DELETE FROM shop_hidden_products WHERE product_id=?',[q.params.id]);r.json({ok:true})});
router.use((e,q,r,n)=>{if(!e.status)console.error(e.message);r.status(e.status||500).json({message:e.status?e.message:'Database or server error'})});
module.exports={router,init};
