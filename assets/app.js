
    (() => {
      "use strict";
      const sheet = document.getElementById("sheet");
      const titleEl = document.getElementById("sheet-title");
      const panels = document.querySelectorAll(".panel");
      const titles = {
        menu: "Explorar Universe",
        os: "wrbycker OS",
        pixelboard: "PixelBoard Studio",
        personajes: "Personajes (Neutral)",
        herramientas: "Herramientas gratuitas",
        guias: "Guías y ayuda",
        about: "wrbycker Universe"
      };

      function openPanel(key) {
        if (!titles[key]) return;
        panels.forEach((p) => { p.hidden = p.id !== "panel-" + key; });
        titleEl.textContent = titles[key];
        if (!sheet.open) sheet.showModal();
        sheet.scrollTop = 0;
        document.getElementById("sheet-close").focus({preventScroll:true});
      }

      document.querySelectorAll("[data-open]").forEach((el) => {
        el.addEventListener("click", () => openPanel(el.dataset.open));
      });
      document.getElementById("sheet-close").addEventListener("click", () => sheet.close());
      sheet.addEventListener("click", (e) => {
        if (e.target === sheet) sheet.close();
      });

      // wrbycker OS tabs
      const osData = {
        arquitectura: {
          code: "KOTLIN + JETPACK COMPOSE",
          specs: "minSdk 31 · targetSdk 36",
          title: "Arquitectura modular y limpia",
          desc: "Construido con MVVM, DataStore y corrutinas sin WebView ni funciones de relleno.",
          points: [
            "Notificaciones multimedia en vivo y At a Glance sin clave de API.",
            "Soporte completo de widgets del sistema y fondo de pantalla nativo.",
            "Optimizado para pantallas pOLED con negro real."
          ]
        },
        experiencia: {
          code: "OBJETIVO · 120 HZ",
          specs: "Android 12–16 · pOLED",
          title: "Fluidez nativa para el día a día",
          desc: "Gestos calibrados, cajón rápido y buscador inferior con ajuste al teclado.",
          points: [
            "Navegación adaptada al botón Atrás.",
            "Integración directa con reproductor multimedia activo.",
            "Iconos adaptativos con margen seguro para máscaras circulares."
          ]
        },
        privacidad: {
          code: "LOCAL-FIRST · SIN TELEMETRÍA",
          specs: "Preferencias locales",
          title: "Control de datos y permisos",
          desc: "Sin rastreadores ni cuentas obligatorias; permisos solo bajo demanda.",
          points: [
            "Cero analíticas ocultas ni SDKs invasivos.",
            "Preferencias guardadas en DataStore local.",
            "El clima y las noticias requieren conexión para actualizarse."
          ]
        }
      };
      const osBtns = document.querySelectorAll("[data-os]");
      osBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = osData[btn.dataset.os];
          if (!item) return;
          osBtns.forEach((b) => b.setAttribute("aria-selected", String(b === btn)));
          document.getElementById("os-code").textContent = item.code;
          document.getElementById("os-specs").textContent = item.specs;
          document.getElementById("os-title").textContent = item.title;
          document.getElementById("os-desc").textContent = item.desc;
          const ul = document.getElementById("os-points");
          ul.replaceChildren();
          item.points.forEach((txt) => {
            const li = document.createElement("li");
            li.textContent = txt;
            ul.append(li);
          });
        });
      });

      // PixelBoard Studio preview
      const stage = document.getElementById("kb-stage");
      const kbLabel = document.getElementById("kb-label");
      const themeNames = { light: "Crystal Light", dark: "Nothing Glass", mint: "Mint Pastel" };
      const shapeNames = { m3: "Material 3", rect: "Rectangular", expressive: "Expressive" };
      const updateKbLabel = () => {
        kbLabel.textContent = themeNames[stage.dataset.theme] + " · " + shapeNames[stage.dataset.shape];
      };
      const kbThemeBtns = document.querySelectorAll("[data-kb-theme]");
      kbThemeBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          kbThemeBtns.forEach((b) => b.setAttribute("aria-selected", String(b === btn)));
          stage.dataset.theme = btn.dataset.kbTheme;
          updateKbLabel();
        });
      });
      const kbShapeBtns = document.querySelectorAll("[data-kb-shape]");
      kbShapeBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          kbShapeBtns.forEach((b) => b.setAttribute("aria-selected", String(b === btn)));
          stage.dataset.shape = btn.dataset.kbShape;
          updateKbLabel();
        });
      });
      const borderBtn = document.getElementById("kb-borders");
      borderBtn.addEventListener("click", () => {
        const on = stage.dataset.borders === "on";
        stage.dataset.borders = on ? "off" : "on";
        borderBtn.textContent = on ? "Bordes OFF" : "Bordes ON";
        borderBtn.setAttribute("aria-selected", String(!on));
      });

      // Neutral Character Builder
      const cName = document.getElementById("c-name");
      const cRole = document.getElementById("c-role");
      const cTraits = document.getElementById("c-traits");
      const cWorld = document.getElementById("c-world");
      const cPreview = document.getElementById("char-preview");
      const cFeedback = document.getElementById("char-feedback");
      function renderChar() {
        cPreview.textContent =
          "# " + (cName.value.trim() || "Sin nombre") + "\n" +
          "**Rol:** " + (cRole.value.trim() || "Sin rol") + "\n\n" +
          "## Personalidad y voz\n" + (cTraits.value.trim() || "Sin rasgos") + "\n\n" +
          "## Contexto neutral\n" + (cWorld.value.trim() || "Sin contexto");
      }
      [cName, cRole, cTraits, cWorld].forEach((el) => el.addEventListener("input", renderChar));
      renderChar();
      document.getElementById("char-copy").addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(cPreview.textContent);
          cFeedback.textContent = "Ficha copiada.";
        } catch (_) {
          cFeedback.textContent = "Selecciona el texto para copiarlo.";
        }
        setTimeout(() => { cFeedback.textContent = ""; }, 2600);
      });

      // Free Tools Filter
      const filterBtns = document.querySelectorAll("[data-tool-filter]");
      const toolItems = document.querySelectorAll("#tool-grid .tool-item");
      filterBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const cat = btn.dataset.toolFilter;
          filterBtns.forEach((b) => b.setAttribute("aria-selected", String(b === btn)));
          toolItems.forEach((item) => {
            item.hidden = cat !== "all" && item.dataset.cat !== cat;
          });
        });
      });
    })();
  
(() => {
  const routes = {inicio:"", creaciones:"personajes", plataformas:"guias", filosofia:"about"};
  function route() {
    const key=routes[location.hash.slice(1)];
    if(typeof key==="string" && key) document.querySelector('[data-open="'+key+'"]').click();
  }
  addEventListener("hashchange",route);
  route();
  let deferredPrompt=null;
  const installButton=document.getElementById("install-universe");
  window.addEventListener("beforeinstallprompt",(event)=>{
    event.preventDefault();
    deferredPrompt=event;
    if(installButton) installButton.hidden=false;
  });
  if(installButton) installButton.addEventListener("click",async()=>{
    if(!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt=null;
    installButton.hidden=true;
  });
  if("serviceWorker" in navigator && window.isSecureContext && location.protocol!=="file:"){
    window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js",{scope:"./"}).catch(()=>{}));
  }
})();