const db=require('./db');
const fail=(status,message)=>Object.assign(new Error(message),{status});
async function init(){
 for(const sql of [
 'CREATE TABLE IF NOT EXISTS shop_admin_settings (id INT PRIMARY KEY, headline VARCHAR(250) NOT NULL DEFAULT \'\', banner VARCHAR(500) NOT NULL DEFAULT \'\', maintenance BOOLEAN NOT NULL DEFAULT FALSE)',
 'CREATE TABLE IF NOT EXISTS shop_inventory (product_id VARCHAR(100), size VARCHAR(40), color VARCHAR(80), quantity INT NOT NULL, PRIMARY KEY(product_id,size,color))',
 'CREATE TABLE IF NOT EXISTS shop_coupons (code VARCHAR(40) PRIMARY KEY, percent INT NOT NULL, active BOOLEAN NOT NULL DEFAULT TRUE)',
 'CREATE TABLE IF NOT EXISTS shop_audit (id INT AUTO_INCREMENT PRIMARY KEY, actor INT NOT NULL, action VARCHAR(250) NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)']) await db.query(sql);
 await db.query('INSERT IGNORE INTO shop_admin_settings(id) VALUES (1)');
}
function mount(router){
 router.get('/settings',async(q,r)=>{const [[s]]=await db.query('SELECT headline,banner,maintenance FROM shop_admin_settings WHERE id=1');r.json(s)});
 router.use('/admin',(q,r,n)=>{if(!['GET','HEAD','OPTIONS'].includes(q.method))r.on('finish',()=>{if(r.statusCode<400)db.execute('INSERT INTO shop_audit(actor,action) VALUES (?,?)',[q.user.id,(q.method+' '+q.path).slice(0,250)]).catch(console.error)});n()});
 router.get('/admin/operations',async(q,r)=>{const [inventory]=await db.query('SELECT i.*,p.name FROM shop_inventory i JOIN products p ON CAST(p.id AS CHAR)=i.product_id');const [coupons]=await db.query('SELECT * FROM shop_coupons');const [audit]=await db.query('SELECT a.*,u.name FROM shop_audit a LEFT JOIN shop_users u ON u.id=a.actor ORDER BY a.id DESC LIMIT 100');const [customers]=await db.query("SELECT u.id,u.name,COUNT(o.id) orders,COALESCE(SUM(CASE WHEN o.status='Delivered' THEN o.total ELSE 0 END),0) revenue FROM shop_users u LEFT JOIN shop_orders o ON o.user_id=u.id WHERE u.role='customer' GROUP BY u.id,u.name ORDER BY revenue DESC LIMIT 100");const [[designs]]=await db.query('SELECT COUNT(*) n FROM shop_designs');const [[settings]]=await db.query('SELECT * FROM shop_admin_settings WHERE id=1');r.json({inventory,coupons,audit,customers,designs:designs.n,settings})});
 router.put('/admin/inventory',async(q,r)=>{const {product_id,size,color,quantity}=q.body;if(!Number.isInteger(quantity)||quantity<0||quantity>100000||!size||!color||size.length>40||color.length>80)throw fail(400,'Invalid stock');const [[p]]=await db.execute('SELECT id FROM products WHERE id=?',[product_id]);if(!p)throw fail(404,'Product not found');await db.execute('INSERT INTO shop_inventory VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE quantity=?',[String(p.id),size,color,quantity,quantity]);r.json({ok:true})});
 router.put('/admin/coupons',async(q,r)=>{const {code,percent,active}=q.body;if(typeof code!=='string'||! /^[A-Z0-9_-]{2,40}$/.test(code)||!Number.isInteger(percent)||percent<1||percent>90)throw fail(400,'Invalid coupon');await db.execute('INSERT INTO shop_coupons VALUES (?,?,?) ON DUPLICATE KEY UPDATE percent=?,active=?',[code,percent,!!active,percent,!!active]);r.json({ok:true})});
 router.put('/admin/settings',async(q,r)=>{const {headline,banner,maintenance}=q.body;if(typeof headline!=='string'||headline.length>250||typeof banner!=='string'||banner.length>500|| (banner&&!/^\/images\/[\w.-]+$/.test(banner)))throw fail(400,'Use a local /images/ file');await db.execute('UPDATE shop_admin_settings SET headline=?,banner=?,maintenance=? WHERE id=1',[headline,banner,!!maintenance]);r.json({ok:true})});
}
module.exports={init,mount};
