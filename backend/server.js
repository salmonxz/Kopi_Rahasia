const express=require('express')
const path=require('path')
const fs=require('fs')
const cors=require('cors')
const mongoose=require('mongoose')
const bcrypt=require('bcryptjs')
const jwt=require('jsonwebtoken')
const multer=require('multer')
require('dotenv').config()
const app=express()
app.use(cors())
app.use(express.json())
const ProductSchema=new mongoose.Schema({name:String,price:Number,category:String,desc:String,img:String,stock:Number},{timestamps:true})
const Product=mongoose.model('Product',ProductSchema)
const UserSchema=new mongoose.Schema({email:{type:String,unique:true},passwordHash:String,role:String},{timestamps:true})
const User=mongoose.model('User',UserSchema)
const OrderSchema=new mongoose.Schema({
  code:String,
  name:String,email:String,phone:String,
  orderType:String,payment:String,bank:String,account:String,notes:String,
  items:[{name:String,price:Number,qty:Number}],
  subtotal:Number,fee:Number,total:Number,status:{type:String,default:'pending'}
},{timestamps:true})
const Order=mongoose.model('Order',OrderSchema)
const SettingSchema=new mongoose.Schema({key:{type:String,unique:true},value:String},{timestamps:true})
const Setting=mongoose.model('Setting',SettingSchema)
const uri=process.env.MONGODB_URI
async function ensureAdmin(){const email='adminkopras@gmail.com';const pass='adminkopras24';const role='admin';const u=await User.findOne({email});if(!u){const hash=await bcrypt.hash(pass,10);await User.create({email,passwordHash:hash,role})}}
if(uri){mongoose.connect(uri).then(ensureAdmin)}
const secret=process.env.JWT_SECRET||'devsecret'
const samples=[
  {name:'Americano',price:20000,category:'kopi',desc:'Espresso dengan air panas, rasa yang lebih ringan',img:''},
  {name:'Caffe Latte',price:28000,category:'kopi',desc:'Espresso dengan susu steam yang creamy',img:''},
  {name:'Cappuccino',price:25000,category:'kopi',desc:'Espresso dengan susu steam dan foam lembut',img:''},
  {name:'Croissant',price:18000,category:'makanan',desc:'Pastry buttery khas Prancis',img:''}
]
const sampleOrders=[
  {code:'ORD-1763019867194',name:'A',email:'a@a.com',phone:'08123',orderType:'Dine in',payment:'Cash',items:[{name:'Americano',price:20000,qty:1},{name:'Croissant',price:18000,qty:1}],subtotal:38000,fee:2000,total:40000,status:'pending',createdAt:new Date(Date.now()-2*24*60*60*1000)},
  {code:'ORD-1763030414514',name:'B',email:'b@b.com',phone:'08124',orderType:'Dine in',payment:'Transfer Bank Indonesia',bank:'Bank Indonesia',items:[{name:'Caffe Latte',price:28000,qty:1},{name:'Cappuccino',price:25000,qty:1}],subtotal:53000,fee:2000,total:55000,status:'pending',createdAt:new Date(Date.now()-10*24*60*60*1000)},
  {code:'ORD-1761556028559',name:'C',email:'c@c.com',phone:'08125',orderType:'Dine in',payment:'Cash',items:[{name:'Americano',price:20000,qty:2}],subtotal:40000,fee:2000,total:42000,status:'pending',createdAt:new Date(Date.now()-20*24*60*60*1000)}
]
const uploadDir=path.join(__dirname,'uploads')
try{fs.mkdirSync(uploadDir,{recursive:true})}catch{}
const storage=multer.diskStorage({destination:(req,file,cb)=>cb(null,uploadDir),filename:(req,file,cb)=>{const ext=path.extname(file.originalname);const base=path.basename(file.originalname,ext).replace(/[^a-z0-9_-]/gi,'');cb(null,Date.now()+"-"+(base||'file')+ext)}})
const upload=multer({storage})
app.get('/api/health',(req,res)=>{res.json({db:mongoose.connection.readyState})})
app.get('/api/products',async(req,res)=>{const count=await Product.countDocuments();if(count===0){await Product.insertMany(samples)}const list=await Product.find().sort({name:1});res.json(list)})
app.post('/api/products',maybeAuth,async(req,res)=>{try{const b=req.body||{};const name=(b.name||'').trim();const price=Number(b.price||0);const stock=Number(b.stock||0);const category=((b.category||'kopi')+'').toLowerCase();const desc=b.desc||'';const img=b.img||'';if(!name||price<=0){return res.status(400).json({ok:false,error:'invalid_input'})}const doc=await Product.create({name,price,category,desc,img,stock});res.json({ok:true,id:doc._id})}catch(e){res.status(400).json({ok:false,error:'server_error'})}})
app.put('/api/products/:id',maybeAuth,async(req,res)=>{try{const id=req.params.id;if(!mongoose.Types.ObjectId.isValid(id)){return res.status(404).json({ok:false})}const b=req.body||{};const payload={};if('name' in b)payload.name=(b.name||'').trim();if('price' in b)payload.price=Number(b.price||0);if('category' in b)payload.category=((b.category||'kopi')+'').toLowerCase();if('desc' in b)payload.desc=b.desc||'';if('img' in b)payload.img=b.img||'';if('stock' in b)payload.stock=Number(b.stock||0);const doc=await Product.findByIdAndUpdate(id,payload,{new:true});if(!doc){return res.status(404).json({ok:false})}res.json({ok:true})}catch(e){res.status(400).json({ok:false,error:'server_error'})}})
app.delete('/api/products/:id',maybeAuth,async(req,res)=>{try{const id=req.params.id;if(!mongoose.Types.ObjectId.isValid(id)){return res.status(404).json({ok:false})}const r=await Product.deleteOne({_id:id});res.json({ok:r.deletedCount>0})}catch(e){res.status(400).json({ok:false})}})
app.get('/api/admin/exists',async(req,res)=>{const u=await User.findOne({email:'adminkopras@gmail.com'}).lean();res.json({exists:!!u,email:u?u.email:null})})
app.post('/api/orders',async(req,res)=>{
  try{
    const ts=Date.now()
    const code=`ORD-${ts}`
    const doc=await Order.create({...req.body,code})
    res.json({ok:true,code,id:doc._id})
  }catch(e){res.status(400).json({ok:false,error:'invalid'})}
})
app.post('/api/admin/login',async(req,res)=>{const {email,password}=req.body||{};const u=await User.findOne({email});if(!u){return res.status(401).json({ok:false})}const ok=await bcrypt.compare(password,u.passwordHash);if(!ok){return res.status(401).json({ok:false})}const token=jwt.sign({uid:String(u._id),role:u.role,email:u.email},secret,{expiresIn:'2h'});res.json({ok:true,token})})
function maybeAuth(req,res,next){const h=req.headers.authorization||'';const t=h.startsWith('Bearer ')?h.slice(7):'';try{const p=jwt.verify(t,secret);req.user=p}catch(e){}next()}
function auth(req,res,next){const h=req.headers.authorization||'';const t=h.startsWith('Bearer ')?h.slice(7):'';try{const p=jwt.verify(t,secret);req.user=p;next()}catch(e){res.status(401).json({ok:false})}}
app.get('/api/orders',maybeAuth,async(req,res)=>{const lim=Number(req.query.limit||'50');const q={};const status=(req.query.status||'').toLowerCase();if(status&&['pending','confirmed','cancelled'].includes(status)){q.status=status}const count=await Order.countDocuments();if(count===0){await Order.insertMany(sampleOrders)}const list=await Order.find(q).sort({createdAt:-1}).limit(lim);res.json(list)})
app.get('/api/orders/by-email',async(req,res)=>{try{const email=(req.query.email||'').trim().toLowerCase();if(!email){return res.status(400).json({ok:false,error:'email_required'})}const count=await Order.countDocuments();if(count===0){await Order.insertMany(sampleOrders)}const list=await Order.find({$expr:{$eq:[{$toLower:'$email'},email]}}).sort({createdAt:-1});res.json(list)}catch(e){res.status(400).json({ok:false,error:'server_error'})}})
app.get('/api/admin/metrics',auth,async(req,res)=>{const s=new Date();s.setHours(0,0,0,0);const e=new Date();const today=await Order.find({createdAt:{$gte:s,$lte:e}});const ordersToday=today.length;const itemsToday=today.reduce((a,o)=>a+o.items.reduce((x,i)=>x+i.qty,0),0);const revenueToday=today.reduce((a,o)=>a+o.total,0);const customers=await Order.distinct('email');const productsCount=await Product.countDocuments();const pending=await Order.countDocuments({status:'pending'});res.json({ordersToday,itemsToday,revenueToday,customers:customers.length,productsCount,pending})})
app.put('/api/orders/:id/status',auth,async(req,res)=>{try{const id=req.params.id;if(!mongoose.Types.ObjectId.isValid(id)){return res.status(404).json({ok:false})}const status=(req.body&&req.body.status||'').toLowerCase();if(!['pending','confirmed','cancelled'].includes(status)){return res.status(400).json({ok:false,error:'invalid_status'})}const doc=await Order.findByIdAndUpdate(id,{status},{new:true});if(!doc){return res.status(404).json({ok:false})}res.json({ok:true})}catch(e){res.status(400).json({ok:false})}})
app.post('/api/upload',auth,upload.single('file'),(req,res)=>{if(!req.file){return res.status(400).json({ok:false})}const url='/uploads/'+req.file.filename;res.json({ok:true,url})})
app.get('/api/settings/:key',async(req,res)=>{try{const doc=await Setting.findOne({key:req.params.key});res.json({ok:true,value:doc?doc.value:null})}catch(e){res.status(400).json({ok:false})}})
app.put('/api/settings/:key',auth,async(req,res)=>{try{const key=req.params.key;const value=req.body.value||'';await Setting.findOneAndUpdate({key},{value},{upsert:true,new:true});res.json({ok:true})}catch(e){res.status(400).json({ok:false})}})
const publicDir=path.join(__dirname,'public')
app.use(express.static(publicDir))
app.use('/uploads',express.static(uploadDir))
const viewRoutes=require('./src/routes/viewRoutes')
app.use('/',viewRoutes)
const port=process.env.PORT||4000
app.listen(port)
