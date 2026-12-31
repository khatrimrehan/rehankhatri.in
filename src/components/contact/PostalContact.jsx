import { useEffect, useRef } from "react";
import { contactCinema } from "../../animations/homeCinema";
import { box } from "../../scroll/scroller";
import css from "../../styles/postal-contact.css?inline";
import markup from "../../templates/postal-contact.html?raw";

export default function PostalContact() {
  const host = useRef(null);
  useEffect(() => {
    const root =
      host.current.shadowRoot || host.current.attachShadow({ mode: "open" });
    root.innerHTML = `<style>${css}</style>${markup}`;

    const $ = (s) => root.querySelector(s),
      who = $("#name"),
      email = $("#email"),
      project = $("#project"),
      timing = $("#timing"),
      note = $("#note"),
      dlg = $("dialog"),
      dest = "work@rehankhatri.in";
    const scene = $("main");
    const envelope = $(".postal-bg svg");
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    const observer = new IntersectionObserver(([entry]) => {
      scene.classList.toggle("arrived", entry.isIntersecting);
    });
    observer.observe(scene);
    scene.onpointermove = e => {
      if (e.pointerType !== "mouse" || !motion.matches) return;
      const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      envelope.style.transform = "translate3d(" + x * -38 + "px," + y * -28 + "px,0)";
    };
    scene.onpointerleave = () => envelope.style.removeProperty("transform");
    function openDialog() {
      dlg.showModal();
      box().style.overflowY = "hidden";
    }
    dlg.onclose = () => {
      if (!dlg.open) box().style.overflowY = "";
    };
    const options = {
      project: [
        "build a website",
        "design an app",
        "launch a shop",
        "add motion",
        "discuss a role",
        "say hello",
      ],
      timing: ["this week", "next month", "in 2–3 months", "when it suits us"],
    };
    function update() {
      who.setCustomValidity(
        who.value && !who.value.trim() ? "Please enter your name." : "",
      );
      for (const field of [who, email]) {
        field.previousElementSibling.textContent =
          field.value || field.placeholder;
        field.parentElement.classList.toggle("filled", !!field.value.trim());
      }
      const simple = project.dataset.value === "say hello";
      $("#schedule").hidden = simple;
      const flags = [
        who.validity.valid,
        !!project.dataset.value,
        ...(simple ? [] : [!!timing.dataset.value]),
        email.validity.valid,
      ];
      const progress =
        flags.filter(Boolean).length + " / " + flags.length + " filled";
      scene.classList.toggle("complete", flags.every(Boolean));
      if ($("#progress").textContent !== progress) {
        $("#progress").textContent = progress;
        $(".meter").innerHTML = flags
          .map((f) => '<b class="' + (f ? "lit" : "") + '"></b>')
          .join("");
      }
    }
    for (const el of [who, email]) {
      el.oninput = el.onchange = update;
    }
    function choose(el, resume = false) {
      const key = el.id;
      $("#cap").textContent = key === "project" ? "PROJECT" : "TIMING";
      $("#heading").textContent =
        key === "project"
          ? "What would you like to do?"
          : "When should we start?";
      $("#review").hidden = true;
      const list = $("#choices");
      list.replaceChildren();
      options[key].forEach((v, i) => {
        const b = document.createElement("button");
        b.className = "opt";
        b.style.setProperty("--delay", i * 30 + "ms");
        b.textContent = v;
        const mark = document.createElement("span");
        mark.textContent =
          el.dataset.value === v ? "✓" : String(i + 1).padStart(2, "0");
        b.append(mark);
        if (el.dataset.value === v) b.classList.add("selected");
        b.onclick = () => {
          el.textContent = el.dataset.value = v;
          el.parentElement.classList.add("filled");
          dlg.close();
          update();
          if (resume) assemble();
        };
        list.append(b);
      });
      openDialog();
      (list.querySelector(".selected") || list.firstChild).focus();
    }
    project.onclick = () => choose(project);
    timing.onclick = () => choose(timing);
    $("#extra").onclick = (e) => {
      note.hidden = !note.hidden;
      e.currentTarget.setAttribute("aria-expanded", !note.hidden);
      e.currentTarget.textContent = note.hidden
        ? note.value.trim()
          ? "+ Edit note"
          : "+ Add note"
        : "− Hide note";
      if (!note.hidden) note.focus();
    };
    const direct = $("#direct");
    const enabled = import.meta.env.VITE_DIRECT_CONTACT === "true";
    direct.hidden = !enabled;
    if (enabled) $("#send").className="link";
    const controller = new AbortController();
    let lastSent = "";
    let pending = false;
    const payload = () => JSON.stringify({
      name: who.value.trim(), email: email.value.trim(), project: project.dataset.value,
      timing: $("#schedule").hidden ? "" : timing.dataset.value || "",
      note: note.value.trim(), website: $("#website").value,
    });
    direct.onclick = async () => {
      if (!enabled || pending || lastSent === payload()) return;
      const body = payload();
      pending = true;
      direct.disabled = true;
      direct.textContent = "Sending…";
      $("#info").textContent = "Sending your postcard…";
      try {
        const response = await fetch("/api/contact", {
          method: "POST", headers: {"Content-Type":"application/json"}, body,
          signal: controller.signal,
        });
        if (!response.ok || (await response.json()).ok !== true) throw new Error();
        lastSent = body;
        $("#info").textContent = "Postcard accepted for delivery.";
      } catch {
        $("#info").textContent = "Delivery not confirmed. Open your email app or copy the note.";
      } finally {
        pending = false;
        direct.disabled = lastSent === payload();
        direct.textContent = direct.disabled ? "Sent ✓" : "Send postcard ↗";
      }
    };
    function assemble() {
      update();
      if (!who.reportValidity()) return;
      if (!project.dataset.value) return choose(project, true);
      if (!$("#schedule").hidden && !timing.dataset.value)
        return choose(timing, true);
      if (!email.reportValidity()) return;
      const msg =
        "Hey Rehan,\n\nI’m " +
        who.value.trim() +
        " and I’d like to " +
        project.textContent +
        "." +
        ($("#schedule").hidden
          ? ""
          : " Let’s start " + timing.textContent + ".") +
        (note.value.trim() ? "\n\n" + note.value.trim() : "") +
        "\n\nYou can reach me at " +
        email.value.trim() +
        ".";
      $("#heading").textContent = "Your note";
      $("#cap").textContent = "TO / " + dest;
      $("#choices").replaceChildren();
      $("#text").textContent = msg;
      $("#review").hidden = false;
      direct.disabled = pending || lastSent === payload();
      direct.textContent = pending ? "Sending…" : direct.disabled ? "Sent ✓" : "Send postcard ↗";
      $("#info").textContent = !enabled ? "Review and send from your email app." :
        pending ? "Sending your postcard…" : direct.disabled ? "Postcard accepted for delivery." :
        "Review before sending to Rehan.";

      $("#send").href =
        "mailto:" +
        dest +
        "?subject=" +
        encodeURIComponent(who.value.trim() + " — " + project.textContent) +
        "&body=" +
        encodeURIComponent(msg);
      openDialog();
    }
    $("form").onsubmit = (e) => {
      e.preventDefault();
      assemble();
    };
    $("#edit").onclick = $("#close").onclick = () => dlg.close();
    dlg.onclick = (e) => {
      const r = dlg.getBoundingClientRect();
      if (
        e.target === dlg &&
        (e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom)
      )
        dlg.close();
    };
    $("#copy").onclick = async () => {
      try {
        await navigator.clipboard.writeText($("#text").textContent);
        $("#info").textContent = "Letter copied.";
      } catch {
        const range = document.createRange();
        range.selectNodeContents($("#text"));
        const sel = getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        $("#info").textContent = document.execCommand("copy")
          ? "Letter copied."
          : "Select Copy to copy the highlighted letter.";
      }
    };
    update();
    const stopCinema = contactCinema(root, host.current);

    return () => {
      stopCinema();
      controller.abort();
      observer.disconnect();
      dlg.onclose = null;
      if (dlg.open) {
        dlg.close();
        box().style.overflowY = "";
      }
      root.replaceChildren();
    };
  }, []);
  return <section id="contact" aria-label="Contact Rehan" ref={host} />;
}
