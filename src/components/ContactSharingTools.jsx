import React,{useState} from "react";
import {profileUrl} from "@/lib/profileUrl";
import {toPngDataUrl} from "@/lib/qrCode";
import {Button} from "@/components/ui/button";
export default function ContactSharingTools({profile}) {
 const [notice,setNotice]=useState(""),[busy,setBusy]=useState(false);
 const url=profileUrl(profile.username);
 const signature=[profile.display_name||profile.username,profile.occupation,url].filter(Boolean).join("\n");
 async function copy(){try{await navigator.clipboard.writeText(signature);setNotice("Signature copied. Paste it into your email settings.")}catch{setNotice("Select and copy the signature text.")}}
 async function download(){
  setBusy(true);setNotice("");
  try {
   const qr = await toPngDataUrl(url+"?source=qr",{margin:4,width:480,color:"#111111",background:"#ffffff"});
   const img=new Image();img.src=qr;await img.decode();
   const canvas=document.createElement("canvas");canvas.width=1920;canvas.height=1080;
   const ctx=canvas.getContext("2d");ctx.fillStyle="#111318";ctx.fillRect(0,0,1920,1080);ctx.fillStyle="#ffffff";ctx.font="bold 56px Arial";ctx.fillText(String(profile.display_name||profile.username).slice(0,40),1100,150,690);ctx.font="34px Arial";ctx.fillText(String(profile.occupation||"Scan to connect").slice(0,55),1100,205,690);ctx.drawImage(img,1300,360,440,440);ctx.font="30px Arial";ctx.fillText("Scan to connect",1300,850,440);
   const link=document.createElement("a");link.download="tap-meeting-background.png";link.href=canvas.toDataURL("image/png");link.click();setNotice("Background downloaded. Add it to your meeting app.")
  } catch {setNotice("Unable to create the background. Please try again.");}finally{setBusy(false)}
 }
 return <section className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-3"><h2 className="font-bold">Email signature & meeting background</h2><p className="text-xs text-white/55">Your profile link stays current. Share only what you want recipients to see.</p><pre className="whitespace-pre-wrap break-all rounded-lg bg-black/25 p-3 text-sm">{signature}</pre><div className="flex flex-wrap gap-2"><Button variant="outline" className="bg-transparent" onClick={copy}>Copy email signature</Button><Button variant="outline" className="bg-transparent" disabled={busy} onClick={download}>{busy?"Creating…":"Download QR meeting background"}</Button></div>{notice&&<p className="text-xs text-white/65" role="status">{notice}</p>}</section>
}
