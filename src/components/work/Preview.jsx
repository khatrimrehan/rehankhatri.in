import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Monitor, Smartphone, X } from "lucide-react";
import { horizontalSwipe } from "../../scroll/horizontalSwipe";
import { box } from "../../scroll/scroller";

export default function Preview({ project, close }) {
  const dialog = useRef(null);
  const [mobile, setMobile] = useState(() => matchMedia("(orientation:portrait)").matches);
  useLayoutEffect(() => {
    const node = dialog.current;
    const wrapper = box();
    const before = wrapper.style.overflowY;
    node.showModal();
    const detach = horizontalSwipe(node.querySelector(".project-lens"), direction => setMobile(direction > 0));
    wrapper.style.overflowY = "hidden";
    return () => {
      detach();
      node.close();
      wrapper.style.overflowY = before;
    };
  }, []);
  return createPortal(
    <dialog className="project-dialog" ref={dialog} onCancel={close}
      onClick={e => { if (e.target === dialog.current) close(); }} aria-labelledby="preview-title">
      <div>
        <div className="project-heading">
          <h2 id="preview-title">{project.name}</h2>
          {project.mobile && <div className="project-devices" role="group" aria-label="Preview size">
            <button onClick={() => setMobile(false)} aria-pressed={!mobile} aria-label="Desktop preview"><Monitor size={18}/></button>
            <button onClick={() => setMobile(true)} aria-pressed={mobile} aria-label="Mobile preview"><Smartphone size={18}/></button>
          </div>}
          <button className="project-icon" onClick={close} aria-label="Close preview"><X /></button>
        </div>
        <div className="project-lens">
          <img key={String(mobile)} src={(mobile && project.mobile) || project.image} alt={project.name + " interface"} />
        </div>
        <p>{project.description}</p>
      </div>
    </dialog>, document.body
  );
}

