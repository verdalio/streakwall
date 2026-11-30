// GET -> {garmin: bool}: whether this server has a Garmin Personal API key set (self-host only). Never returns the key.
const {json}=require('../lib/util');const garmin=require('../lib/garmin');
module.exports=async(req,res)=>json(res,200,{garmin:garmin.have()});
