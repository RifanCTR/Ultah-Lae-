(function () {
  var notif = document.getElementById("notif");
  var phone = document.getElementById("phone");
  var flash = document.getElementById("flash");
  var audio = document.getElementById("ultah-audio");
  var statusTime = document.getElementById("status-time");
  var lockTime = document.getElementById("lock-time");
  var lockDate = document.getElementById("lock-date");

  var opened = false;

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function updateClock() {
    var now = new Date();
    var h = now.getHours();
    var m = now.getMinutes();
    var timeStr = pad(h) + ":" + pad(m);
    if (statusTime) statusTime.textContent = timeStr;
    if (lockTime) lockTime.textContent = timeStr;

    if (lockDate) {
      var days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
      var months = [
        "Januari", "Februari", "Maret", "April", "Mei", "Juni",
        "Juli", "Agustus", "September", "Oktober", "November", "Desember"
      ];
      lockDate.textContent =
        days[now.getDay()] + ", " + now.getDate() + " " + months[now.getMonth()];
    }
  }

  updateClock();
  setInterval(updateClock, 15000);

  function goFlower() {
    try {
      sessionStorage.setItem("lae_music_started", "1");
      if (audio && audio.currentTime > 0) {
        sessionStorage.setItem("lae_music_time", String(audio.currentTime));
      }
      sessionStorage.setItem("lae_flash_in", "1");
    } catch (e) {}
    window.location.href = "flower.html?play=1&flash=1";
  }

  function startMusic() {
    if (!audio) return;
    try {
      audio.preload = "auto";
      var p = audio.play();
      if (p && typeof p.catch === "function") p.catch(function () {});
    } catch (e) {}
  }

  function openNotif() {
    if (opened) return;
    opened = true;

    if (notif) notif.classList.add("is-pressed");
    if (phone) phone.classList.add("is-opening");

    startMusic();

    // Silau naik pelan (~0.55s CSS transition)
    setTimeout(function () {
      if (flash) flash.classList.add("is-on");
      if (phone) phone.classList.add("is-fading");
    }, 220);

    // Tahan putih sebentar, baru pindah page (total ~1.1s)
    setTimeout(function () {
      if (flash) {
        flash.classList.remove("is-on");
        flash.classList.add("is-hold");
      }
      goFlower();
    }, 1100);
  }

  if (notif) {
    notif.addEventListener("click", openNotif);
    notif.addEventListener("touchend", function (e) {
      e.preventDefault();
      openNotif();
    }, { passive: false });
  }

  var screen = document.getElementById("phone-screen");
  if (screen) {
    screen.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest("#notif")) return;
      if (notif && !opened) {
        notif.style.animation = "none";
        void notif.offsetWidth;
        notif.style.animation = "notifIn 0.45s cubic-bezier(0.22, 1, 0.36, 1) both";
      }
    });
  }
})();
