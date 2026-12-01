// GET /quote-wallpaper.png  ->  today's quote as a 1080x2400 phone wallpaper (new quote each midnight IST).
// Optional: ?phone=WxH&style=mono|earth|mist&cat=all|naval|goggins|osho|tweets|thinkers|mavericks
const quote=require('./quote');
module.exports=(req,res)=>{const u=new URL(req.url,'http://x');if(!u.searchParams.get('phone'))u.searchParams.set('phone','1080x2400');req.url='/api/quote'+u.search;return quote(req,res)};
