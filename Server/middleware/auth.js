const jwt=require('jsonwebtoken');

module.exports=(req,res,next)=>{
    const authHeader=req.headers.authorization;
    const cookieHeader=req.headers.cookie || '';
    const cookieToken=cookieHeader
        .split(';')
        .map(part=>part.trim())
        .find(part=>part.startsWith('token='))
        ?.slice('token='.length);
    const token=(authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null) || cookieToken;
    if (!token) return res.status(401).json({error:'No token provided'});
    jwt.verify(token,process.env.JWT_SECRET,(err,decoded)=>{
        if(err) return res.status(401).json({error:'Invalid token'});
        req.user=decoded;
        next();
    });
};