/* house-wall: the Guest screen: QR codes for visitors (Wi-Fi, a guest page ...), opened from the small button on Day.
 * Methods of HouseWallCard, mixed into its prototype in ../card.js; `this` is the card. */

import { W } from '../helpers.js';
import { ICON } from '../icons.js';

/** @satisfies {ThisType<import('../card.js').HouseWallCard>} */
export const guestView = {
  /* the first two codes that have an image: more would be too small to scan */
  _guestCodes() {
    return this._config.guest.codes.filter((q) => q.image).slice(0, 2);
  },

  _guestButton() {
    return this._guestCodes().length
      ? `<button class="gbtn" data-a="guest" aria-label="${W.esc(this._config.guest.title)}">${W.svg(ICON.qr, 24)}</button>`
      : '';
  },

  _guestView() {
    const codes = this._guestCodes()
      .map(
        (q) => `<div class="qr"><img src="${W.esc(q.image)}" alt=""><div class="qn">${W.esc(q.name)}</div>
        <div class="qt">${W.esc(q.text)}</div></div>`,
      )
      .join('');
    return `<div class="pane">
      <div class="lh"><div class="lt">${W.esc(this._config.guest.title)}</div><button class="link" data-a="day">Done</button></div>
      <div class="grow"></div>
      <div class="qrs">${codes}</div>
      <div class="grow"></div>
    </div>`;
  },
};
