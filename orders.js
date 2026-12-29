export function openWhatsApp(lines){
  const message=lines.filter(Boolean).join('\n');
  window.open('https://wa.me/919921431504?text='+encodeURIComponent(message),'_blank','noopener,noreferrer');
}
