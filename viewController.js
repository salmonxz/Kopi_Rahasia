const path=require('path')
const views=path.join(__dirname,'../../views')
function send(res,file){res.sendFile(path.join(views,file))}
module.exports={
  home:(req,res)=>send(res,'index.html'),
  menu:(req,res)=>send(res,'menu.html'),
  checkout:(req,res)=>send(res,'checkout.html'),
  success:(req,res)=>send(res,'success.html'),
  adminLogin:(req,res)=>send(res,'admin/admin.html'),
  adminDashboard:(req,res)=>send(res,'admin/admin-dashboard.html'),
  adminOrders:(req,res)=>send(res,'admin/admin-orders.html'),
  adminProducts:(req,res)=>send(res,'admin/admin-products.html'),
  adminTransactions:(req,res)=>send(res,'admin/admin-transactions.html'),
  adminSettings:(req,res)=>send(res,'admin/admin-settings.html'),
  myOrders:(req,res)=>send(res,'orders.html')
}
