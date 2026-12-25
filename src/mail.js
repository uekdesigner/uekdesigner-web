/* Resend ile e-posta; anahtar yoksa sessizce atlanır */
export async function mail(env,to,subject,text){
  if(!env.RESEND_API_KEY)return;
  const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{authorization:'Bearer '+env.RESEND_API_KEY,'content-type':'application/json'},
    body:JSON.stringify({from:env.MAIL_FROM||'UEK Designer <noreply@uekdesigner.com>',to:[to],reply_to:'uek@uekdesigner.com',subject,text})});
  if(!r.ok)console.error('mail',r.status);
}
