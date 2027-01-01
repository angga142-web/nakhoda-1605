// Kapal di cakrawala, dilihat lewat teropong. Hanya ciri yang sudah diamati yang ikut digambar.
export function teropong(c) {
  const lihat = Object.fromEntries(c.ciri.slice(0, c.lihat)), ada = (k) => k in lihat, dalam = ada(1) ? (lihat[1] === 0 ? 11 : -5) : 3, kabur = ada(0) && ada(1) ? 0.5 : 1.6;
  const orang = !ada(0) ? [] : lihat[0] === 0 ? [-62, -52, -43, -33, -22, -10, 4, 14, 25, 36, 46, 56] : lihat[0] === 1 ? [-46, 12, 44] : [];
  const miring = ada(2) ? [0, -5, 9][lihat[2]] : 0;
  return `<svg viewBox="0 0 390 260" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Kapal dilihat lewat teropong"><defs><linearGradient id="tlangit" x2="0" y2="1"><stop stop-color="#2f8fb4"/><stop offset=".62" stop-color="#ffcf9a"/><stop offset=".63" stop-color="#1c7f9c"/><stop offset="1" stop-color="#14346e"/></linearGradient><radialGradient id="ttepi"><stop offset=".72" stop-color="#0a1330" stop-opacity="0"/><stop offset="1" stop-color="#0a1330" stop-opacity=".85"/></radialGradient><clipPath id="tlensa"><circle cx="195" cy="130" r="116"/></clipPath><clipPath id="tair"><path d="M0 0H390V166H0z"/></clipPath><filter id="tkabur"><feGaussianBlur stdDeviation="${kabur}"/></filter></defs>
  <rect width="390" height="260" fill="#0a1330"/><g clip-path="url(#tlensa)"><rect width="390" height="260" fill="url(#tlangit)"/><circle cx="262" cy="118" r="20" fill="#fff0cf" opacity=".8"/>
  <g clip-path="url(#tair)" filter="url(#tkabur)"><g class="ayun" transform="translate(195 ${150 + dalam}) rotate(${miring})">
  <path d="M-3-96h5V0h-5zM-44-74h4V0h-4z" fill="#241f45"/><path d="M-30-88L48-98Q62-62 46-22L-26-16Q-10-52-30-88z" fill="#e8b878"/><path d="M-72-70L-38-76Q-28-46-38-16L-68-12Q-60-42-72-70z" fill="#d79a62"/><path d="M-22-60L54-68M-18-36L52-44" stroke="#241f45" stroke-opacity=".35" stroke-width="2"/>
  ${ada(3) ? (lihat[3] === 0 ? `<path class="kibar" d="M2-96q12-8 24 0t20-2v-15q-10 6-20 1t-24 1z" fill="#c8402c"/>` : "") : ""}
  ${orang.map((x, i) => `<g transform="translate(${x} ${-5 + Math.abs(x) * -0.06})"><path d="M-3 0v-9q3-3 6 0v9z" fill="${["#3a1f4a", "#7a2a3a", "#1f4a5e"][i % 3]}"/><circle cy="-13" r="3" fill="#5c3626"/></g>`).join("")}
  <path d="M-92-14Q-76 2-60-2H58Q78-4 98-22 90 22 62 34H-58Q-82 24-92-14z" fill="#4a2436"/><path d="M-88-5Q-76 8-60 5H60Q78 3 94-11" stroke="#d98a52" stroke-width="3" fill="none"/></g></g>
  <g fill="none" stroke="#bfeee6" stroke-width="2.4" stroke-linecap="round" opacity=".8"><path d="M96 168q14-5 28 0t28 0M214 170q14-5 28 0t28 0M130 184q12-4 24 0M236 190q12-4 24 0"/></g>
  <circle cx="195" cy="130" r="116" fill="url(#ttepi)"/></g><circle cx="195" cy="130" r="118" fill="none" stroke="#e0a24a" stroke-width="7"/><circle cx="195" cy="130" r="123" fill="none" stroke="#6b3b1c" stroke-width="4"/></svg>`;
}
