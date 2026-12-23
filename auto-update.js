// Keeps the site and app on the newest version: when you come back to it, it checks for an update and reloads if there is one.
(function(){
  var tag=null, away=0;
  function check(){return fetch(location.pathname,{method:"HEAD",cache:"no-store"}).then(function(r){return r.headers.get("etag")||r.headers.get("last-modified")}).catch(function(){return null})}
  check().then(function(t){tag=t});
  if("serviceWorker" in navigator){
    var had=!!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange",function(){if(had&&document.visibilityState==="hidden"){had=false;location.reload()}});
  }
  document.addEventListener("visibilitychange",function(){
    if(document.visibilityState==="hidden"){away=Date.now();return}
    if("serviceWorker" in navigator)navigator.serviceWorker.getRegistration().then(function(r){if(r)r.update()});
    if(Date.now()-away<30000)return;
    check().then(function(t){if(tag&&t&&t!==tag)location.reload()});
  });
  setInterval(function(){if(document.visibilityState==="hidden")return;check().then(function(t){if(tag&&t&&t!==tag){tag=t;var b=document.getElementById("elk-upd");if(!b){b=document.createElement("button");b.id="elk-upd";b.textContent="Update ready - tap to refresh";b.style.cssText="position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:99999;padding:10px 16px;border-radius:20px;border:0;background:#1d2433;color:#fff;font:600 13px system-ui;box-shadow:0 4px 14px rgba(0,0,0,.25)";b.onclick=function(){location.reload()};document.body.appendChild(b)}}})},300000);
})();
