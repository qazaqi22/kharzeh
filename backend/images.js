const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const directory = path.resolve(process.env.UPLOAD_DIR || path.join(__dirname, 'uploads'));
const max = 5 * 1024 * 1024;
const invalid = message => Object.assign(new Error(message), {status:400});
function decode(value) {
  const m = typeof value === 'string' && /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!m || m[2].length > Math.ceil(max/3)*4) throw invalid('Choose a JPG, PNG or WebP image up to 5 MB');
  const bytes = Buffer.from(m[2], 'base64');
  if (bytes.length > max || bytes.length < 16) throw invalid('Invalid image size');
  const type = m[1];
  const valid = type === 'jpeg' ? bytes[0]===255 && bytes[1]===216 && bytes[2]===255 && bytes.at(-2)===255 && bytes.at(-1)===217 : type === 'png' ? bytes.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')) && bytes.toString('ascii',12,16)==='IHDR' : bytes.toString('ascii',0,4)==='RIFF' && bytes.toString('ascii',8,12)==='WEBP' && bytes.readUInt32LE(4)+8===bytes.length;
  if (!valid) throw invalid('Image content does not match its type');
  return {bytes, extension:type==='jpeg'?'jpg':type};
}
async function save(value) {
  const {bytes,extension}=decode(value);
  await fs.mkdir(directory,{recursive:true});
  const name=crypto.randomUUID()+'.'+extension;
  await fs.writeFile(path.join(directory,name),bytes,{flag:'wx'});
  return '/uploads/'+name;
}
async function discard(url) { await fs.unlink(path.join(directory,path.basename(url))).catch(console.error); }
module.exports={directory,decode,save,discard};
