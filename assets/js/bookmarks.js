// Preserve existing bookmarks to the former portfolio sections and film modes.
function followBookmark(){
 const k=location.hash.slice(1),mode=new URLSearchParams(location.search).get('mode');
 if(mode==='ambient'||mode==='story')location.replace('grid/index.html'+location.search);
 else if(['projects','career','skills','publications','resume','contact','outlooks'].includes(k))location.replace(k+'.html');
}
followBookmark();
addEventListener('hashchange',followBookmark);
