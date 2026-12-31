// One scroll container on every device. CSS sticky holds the pinned scenes.
export const touch = matchMedia("(pointer: coarse)").matches;
export const box = () => document.getElementById("smooth-wrapper");
export const pageY = () => box()?.scrollTop ?? 0;
export const setPageY = (y) => { const node = box(); if (node) node.scrollTop = y; };
export const maxY = () => { const node = box(); return node ? node.scrollHeight - node.clientHeight : 0; };
export const isReturning = () => document.documentElement.classList.contains("returning-top");
