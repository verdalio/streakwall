// GET -> {garmin: bool}: Garmin is per user now (each person pastes their own Personal API key), so it is always available.
const {json}=require('../util');
module.exports=async(req,res)=>json(res,200,{garmin:true});
