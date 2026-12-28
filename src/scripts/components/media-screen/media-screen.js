import Util from '@services/util.js';
import './media-screen.scss';

/** Class representing a media screen based on the H5P.Components cover page */
export default class MediaScreen {
  /**
   * @class
   * @param {object} [params] Parameters.
   * @param {number} [params.contentId] H5P content id.
   * @param {string} [params.title] Title.
   * @param {string} [params.introduction] Introduction, can contain HTML.
   * @param {object} [params.medium] H5P.Image or H5P.Video parameters.
   * @param {object} [params.l10n] Localization strings.
   * @param {string} [params.l10n.buttonText] Button text.
   * @param {object} [callbacks] Callbacks.
   * @param {function} [callbacks.onButtonClicked] Callback when button clicked.
   * @param {function} [callbacks.onResized] Callback when medium changed size.
   */
  constructor(params = {}, callbacks = {}) {
    this.params = Util.extend({
      title: '',
      l10n: {
        buttonText: 'Close',
      },
    }, params);

    this.callbacks = Util.extend({
      onButtonClicked: () => {},
      onResized: () => {},
    }, callbacks);

    const hasMedium = this.hasMediumFile(this.params.medium);

    // Editor may store markup without any text
    const hasIntroduction =
      Util.toPlainText(this.params.introduction).trim() !== '';

    this.dom = H5P.Components.CoverPage({
      title: this.params.title,
      ...(hasIntroduction && { description: this.params.introduction }),
      useMediaContainer: hasMedium,
      icon: 'calendar',
      buttonLabel: this.params.l10n.buttonText,
      buttonOnClick: () => {
        this.hide();
        this.callbacks.onButtonClicked();
      },
    });
    this.dom.classList.add('h5p-content-calendar-media-screen');

    if (hasMedium) {
      this.initMediumOnceVisible();
    }
  }

  /**
   * Return the DOM for this class.
   * @returns {HTMLElement} DOM for this class.
   */
  getDOM() {
    return this.dom;
  }

  /**
   * Determine whether medium has a file that can be displayed.
   * @param {object} [medium] H5P medium parameters.
   * @returns {boolean} True, if medium has a file. Else false.
   */
  hasMediumFile(medium) {
    return !!(medium?.params?.file || medium?.params?.sources?.length);
  }

  /**
   * Initialize medium once visible and ready. YouTube requires the video to be
   * attached to the DOM.
   */
  initMediumOnceVisible() {
    // iOS doesn't feature window.requestIdleCallback
    const callback = window.requestIdleCallback ?? window.requestAnimationFrame;

    callback(() => {
      const observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          observer.disconnect();
          this.initMedium();
        }
      }, {
        root: document.documentElement,
        threshold: 0,
      });
      observer.observe(this.dom);
    });
  }

  /**
   * Initialize medium.
   */
  initMedium() {
    if (this.params.contentId === undefined) {
      return;
    }

    const medium = this.params.medium;

    if ((medium.library || '').split(' ')[0] === 'H5P.Video') {
      medium.params.visuals.fit = false;
    }

    const instance = H5P.newRunnable(
      medium,
      this.params.contentId,
      H5P.jQuery(this.dom.querySelector('.h5p-theme-cover-img')),
      false,
      { metadata: medium.metadata },
    );

    // Height is unknown until medium was loaded
    ['loaded', 'resize'].forEach((eventName) => {
      instance?.on(eventName, () => {
        this.callbacks.onResized();
      });
    });
  }

  /**
   * Show.
   */
  show() {
    this.dom.classList.remove('display-none');
  }

  /**
   * Hide.
   */
  hide() {
    this.dom.classList.add('display-none');
  }
}
