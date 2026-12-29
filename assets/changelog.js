(function(){
  /* The website shows only the big updates, written for DJs. Every small fix is still listed inside Mixpedite after each update. */
  var HIGHLIGHTS=[
    {"version":"0.68.0","date":"2026-12-30","title":"Intuimix is now Mixpedite DJ","items":[
      "New name, new logo, same app. The versions are Mixpedite Free, Mixpedite Pro and Mixpedite Go. Your library, saved sets, settings and key are all where you left them.",
      "The next set you send goes into a Mixpedite folder in your DJ app, and the old Intuimix folder is taken away. Your own playlists aren't touched. In rekordbox, you can delete the old folder yourself."]},
    {"version":"0.64.89 and 0.64.90","date":"2026-12-15","title":"Crash reports and early beta updates","items":[
      "If Intuimix ever stops unexpectedly, it offers to send a short crash report next time it opens. It opens in your email app so you see it first, with no songs, names or files.",
      "Turn on Get beta updates in Settings to get new versions a few days early. Leave it off and you only get versions that have held up for a few days."]},
    {"version":"0.64.73 to 0.64.79","date":"2026-12-15","title":"VirtualDJ support","items":[
      "Send to VirtualDJ: sets land in an Intuimix folder in My Lists (VirtualDJ 2024 and newer), with your cue points and beatgrids. Tested on Mac; Windows is next.",
      "Works with very big VirtualDJ libraries, including ones over 200,000 songs.",
      "Clean up my VirtualDJ lists takes out songs listed twice and finds missing songs on your computer or drives. Every list is backed up first, and Undo puts it back."]},
    {"version":"0.64.59 to 0.64.62","date":"2026-12-12","title":"Library backup and Send feedback","items":[
      "Library backup saves a copy of Intuimix's library, saved sets and settings about once a day (never your music), and Put it back restores it.",
      "Send feedback in Settings: rate it, tell us what happened, and paste in screenshots. It opens in your email app, addressed to DJ1203 Labs.",
      "Big jobs slow down a little instead of running out of memory on very large libraries."]},
    {"version":"0.64.42 to 0.64.58","date":"2026-12-12","title":"Serato DJ Pro support","items":[
      "Send to Serato DJ Pro: sets arrive as crates, with named cue points and beatgrids written into your songs, where Serato keeps them.",
      "Works with MP3, M4A, FLAC, WAV and AIFF. The music itself is never touched, and Intuimix never writes into Serato's own database.",
      "Big Serato libraries sync fast, and the second sync is much faster."]},
    {"version":"0.64.15 to 0.64.17","date":"2026-12-07","title":"Send to rekordbox","items":[
      "Send to rekordbox sends just the songs in your sets, with their cue points and beatgrids.",
      "You choose whose cue points rekordbox uses: keep the ones it already has, or use Intuimix's."]},
    {"version":"0.64.5","date":"2026-12-05","title":"Live energy graph","items":[
      "Drag the energy graph and your set follows it live.",
      "Analyze the songs in your set right from the Your set page, with one button."]},
    {"version":"0.62.3","date":"2026-12-01","title":"Updates install by themselves","items":[
      "Updates install when you open Intuimix, before you start working, so every copy stays current. It never interrupts you mid-session."]},
    {"version":"0.62.0","date":"2026-11-30","title":"Magnets, New Music Inbox and Level Match","items":[
      "Magnets: lists that fill themselves from your music by your rules, like House, 120 to 126 BPM, energy 7 and up.",
      "New Music Inbox finds, adds and analyzes new songs from your downloads folder.",
      "Level Match measures each song's loudness and evens out your whole set."]},
    {"version":"0.61.0","date":"2026-11-30","title":"Built around your own music","items":[
      "Intuimix now works only with your own music files, and puts its effort into building sets and keeping your library clean.",
      "The Streaming page became Charts: open a playlist file or paste a song list to see which songs you own, then build a set from it."]},
    {"version":"0.60.0","date":"2026-11-29","title":"Song parts","items":[
      "Every analyzed song shows its intro, build, drop, breakdown and outro as colored bands on the waveform. Click one to jump to it.",
      "Intelicue puts its Drop and Breakdown cues at the real parts of the song."]},
    {"version":"0.59.0","date":"2026-11-29","title":"Beatgrid editing","items":[
      "Set the grid on the downbeat, type or tap the BPM, nudge or drag the grid, and lock it so a sync never replaces it."]},
    {"version":"0.57.0","date":"2026-11-27","title":"The public beta","items":[
      "Free beta keys for up to two computers, signed installers for Windows and Mac, and automatic updates."]}
  ];
  var box=document.getElementById('cl');
  function esc(s){ return String(s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function day(d){ try{ return new Date(d+'T12:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}); }catch(e){ return d; } }
  box.innerHTML=HIGHLIGHTS.map(function(e,i){ return '<section class="cl-v"><h2>'+esc(e.title)+(i===0?'<span class="cl-new">Latest</span>':'')+'</h2><p class="cl-meta">'+esc(day(e.date))+' &middot; Version '+esc(e.version)+'</p><ul>'+e.items.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ul></section>'; }).join('');
})();
