// 언어. 기본은 한국어다. 문장은 쓰는 자리에 tr(한국어, 영어)로 나란히 적는다.
// 언어를 바꾸면 페이지를 다시 읽는다. 저장이 막힌 브라우저에서는 주소의 ?lang=en 으로 기억한다.
import { store } from './store.js';

const asked = new URLSearchParams(location.search).get('lang')?.slice(0, 2).toLowerCase();
export const lang = ['ko', 'en'].includes(asked) ? asked : store.lang;
export const tr = (ko, en) => (lang === 'en' ? en : ko);
document.documentElement.lang = lang;

export function setLang(to) {
  store.lang = to;
  const u = new URL(location.href);
  if (asked || !store.kept(to)) { if (store.kept(to)) u.searchParams.delete('lang'); else u.searchParams.set('lang', to); location.replace(u); } else location.reload();
}
