import {
  Download,
  Reply,
  MoreVertical,
  Check,
  CheckCheck
} from "lucide-react";

import { useState } from "react";

export default function MessageBubble({
  message,
  own,
  isFirst,
  isLast,
  onReply,
  onDeleteMe,
  onDeleteEveryone,
  onForward
}) {

  if (!message) return null;

  const [showMenu,setShowMenu]=useState(false);
  const [previewImg,setPreviewImg]=useState(null);

  const text = message.text || "";

  const fileUrl =
    message.fileUrl ||
    message.media ||
    null;

  const fileType =
    message.fileType || "";

  const replyTo = message.replyTo;

  const forwardedFrom =
    message.forwardedFrom;

  const isDeleted =
    message.isDeletedForEveryone;

  const isImage =
    fileType?.startsWith("image") ||
    fileUrl?.match(/\.(jpg|jpeg|png|gif|webp)$/i);

  const time = message.createdAt
    ? new Date(message.createdAt).toLocaleTimeString([],{
        hour:"2-digit",
        minute:"2-digit"
      })
    : "";

  /* MESSAGE STATUS */

  const delivered =
    message.deliveredTo?.length > 0;

  const seen =
    message.seenBy?.length > 0;

  const Tick = () => {

    if(!own) return null;

    if(seen)
      return <CheckCheck size={14} className="text-blue-400 ml-1"/>;

    if(delivered)
      return <CheckCheck size={14} className="opacity-80 ml-1"/>;

    return <Check size={14} className="opacity-70 ml-1"/>;

  };

  /* BUBBLE STYLE */

  let bubbleStyle = own
    ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white"
    : "bg-zinc-800 text-white";

  return (
<>
<div
className={`flex ${own ? "justify-end":"justify-start"}`}
onContextMenu={(e)=>{
  e.preventDefault();
  setShowMenu(true);
}}
onDoubleClick={()=>onReply?.()}
>

<div
className={`relative group max-w-xs px-4 py-3 rounded-xl shadow-md ${bubbleStyle}`}
>

{/* MENU ICON */}

<div
className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 cursor-pointer"
onClick={()=>setShowMenu(!showMenu)}
>
<MoreVertical size={16}/>
</div>

{/* FORWARDED */}

{forwardedFrom &&(
<div className="text-[11px] opacity-70 mb-1">
📤 Forwarded
</div>
)}

{/* REPLY PREVIEW */}

{replyTo &&(
<div className="border-l-4 border-indigo-400 pl-2 mb-2 bg-black/20 rounded text-xs">

<div className="flex items-center gap-1">
<Reply size={12}/>
<span className="opacity-80">
Reply
</span>
</div>

<p className="truncate opacity-80">
{replyTo.text || "Media"}
</p>

</div>
)}

{/* MESSAGE CONTENT */}

{isDeleted ? (

<p className="italic opacity-60">
🚫 Message deleted
</p>

) : (

<>
{/* IMAGE */}

{fileUrl && isImage &&(

<img
src={`http://localhost:5007${fileUrl}`}
alt=""
onClick={()=>setPreviewImg(fileUrl)}
className="rounded-lg mb-2 cursor-pointer hover:scale-[1.02] transition max-h-60"
/>

)}

{/* FILE */}

{fileUrl && !isImage &&(

<a
href={`http://localhost:5007${fileUrl}`}
download
className="flex gap-2 text-xs mb-2"
>
📎 File
<Download size={14}/>
</a>

)}

{text &&(
<p className="break-words whitespace-pre-wrap">
{text}
</p>
)}

</>

)}

{/* TIME + STATUS */}

<div className="flex justify-end items-center gap-1 text-[11px] mt-1 text-white/80">

<span>{time}</span>

<Tick/>

</div>

{/* CONTEXT MENU */}

{showMenu &&(

<div className="absolute right-0 top-8 bg-zinc-900 border border-zinc-700 rounded-lg shadow-xl text-xs z-50 overflow-hidden">

<button
onClick={()=>{onReply?.();setShowMenu(false)}}
className="block px-4 py-2 hover:bg-zinc-700 w-full text-left"
>
Reply
</button>

<button
onClick={()=>{onForward?.();setShowMenu(false)}}
className="block px-4 py-2 hover:bg-zinc-700 w-full text-left"
>
Forward
</button>

<button
onClick={()=>{onDeleteMe?.();setShowMenu(false)}}
className="block px-4 py-2 hover:bg-zinc-700 w-full text-left"
>
Delete
</button>

{own &&(

<button
onClick={()=>{onDeleteEveryone?.();setShowMenu(false)}}
className="block px-4 py-2 hover:bg-red-600 w-full text-left"
>
Delete for everyone
</button>

)}

</div>

)}

</div>
</div>

{/* IMAGE PREVIEW */}

{previewImg &&(

<div
className="fixed inset-0 bg-black/90 flex items-center justify-center z-[999]"
onClick={()=>setPreviewImg(null)}
>

<img
src={`http://localhost:5007${previewImg}`}
className="max-h-[90%] rounded-lg"
/>

</div>

)}

</>
);
}