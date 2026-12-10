(function(){
  const client = window.ilmuSupabase;
  const dialog = document.getElementById("authDialog");
  if (!client || !dialog) return;
  const $ = id => document.getElementById(id);
  let mode = "login";
  function message(text, error=false){$("authMessage").textContent=text;$("authMessage").style.color=error?"#b42318":"#16734f";}
  function setMode(next){
    mode=next;
    $("authTitle").textContent=mode==="login"?"Log masuk":"Daftar akaun";
    $("authHint").textContent=mode==="login"?"Log masuk untuk menyimpan kemajuan pembelajaran pada semua peranti.":"Cipta akaun untuk menyimpan kemajuan pembelajaran.";
    $("nameField").hidden=mode==="login";
    $("authPassword").autocomplete=mode==="login"?"current-password":"new-password";
    $("authSubmit").textContent=mode==="login"?"Log masuk":"Daftar akaun";
    $("authSwitch").textContent=mode==="login"?"Belum ada akaun? Daftar":"Sudah ada akaun? Log masuk";
    message("");
  }
  $("accountButton").addEventListener("click",()=>{setMode("login");dialog.showModal()});
  $("authClose").addEventListener("click",()=>dialog.close());
  $("authSwitch").addEventListener("click",()=>setMode(mode==="login"?"signup":"login"));
  $("logoutButton").addEventListener("click",async()=>{const {error}=await client.auth.signOut();if(error)alert(error.message)});
  $("authForm").addEventListener("submit",async e=>{
    e.preventDefault();message("Sedang diproses…");
    const email=$("authEmail").value.trim(),password=$("authPassword").value;
    let result;
    if(mode==="signup"){
      result=await client.auth.signUp({email,password,options:{data:{display_name:$("authName").value.trim()}}});
      if(!result.error && !result.data.session){message("Pendaftaran diterima. Semak e-mel untuk mengesahkan akaun.");return;}
    }else result=await client.auth.signInWithPassword({email,password});
    if(result.error){message(result.error.message,true);return;}
    dialog.close();$("authForm").reset();
  });
  async function syncProgress(session){
    const button=$("accountButton"),logout=$("logoutButton");
    if(!session){button.textContent="Log masuk";logout.hidden=true;window.ilmuUser=null;return;}
    window.ilmuUser=session.user;button.textContent=session.user.user_metadata?.display_name||session.user.email||"Akaun";logout.hidden=false;
    const {data,error}=await client.from("lesson_progress").select("lesson_key").eq("user_id",session.user.id);
    if(error){console.warn("ILMU+ progress sync:",error.message);return;}
    const cloud=new Set((data||[]).map(x=>x.lesson_key));
    const local=new Set(JSON.parse(localStorage.getItem("ilmu-completed")||"[]"));
    cloud.forEach(x=>local.add(x));
    const merged=[...local];
    localStorage.setItem("ilmu-completed",JSON.stringify(merged));
    for(const key of merged){
      const {error:saveError}=await client.from("lesson_progress").upsert({user_id:session.user.id,lesson_key:key},{onConflict:"user_id,lesson_key"});
      if(saveError)console.warn("ILMU+ progress upload:",saveError.message);
    }
    window.dispatchEvent(new CustomEvent("ilmu:progress-synced",{detail:merged}));
  }
  client.auth.getSession().then(({data})=>syncProgress(data.session));
  client.auth.onAuthStateChange((_event,session)=>{syncProgress(session)});
  window.ilmuSaveProgress=async keys=>{
    localStorage.setItem("ilmu-completed",JSON.stringify(keys));
    if(!window.ilmuUser)return;
    for(const key of keys){
      const {error}=await client.from("lesson_progress").upsert({user_id:window.ilmuUser.id,lesson_key:key},{onConflict:"user_id,lesson_key"});
      if(error)console.warn("ILMU+ progress save:",error.message);
    }
  };
})();