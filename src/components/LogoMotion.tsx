"use client";
import { useState } from "react";
import { useI18n } from "@/lib/client";
import { HANDS, LOGO } from "@/lib/logo";

/**
 * A Bahun Baje folds his hands, bows, and becomes the logo: his shawl closes into a diyo and his tupi lights as its flame.
 * Plays once, and again on a tap. public/brand/baunbaje.gif is this animation recorded, for places that cannot run it.
 * The styles are under "Logo animation" in globals.css, and leave the finished logo when motion is reduced.
 */
export function LogoMotion({ className = "" }: { className?: string }) {
  const { t } = useI18n();
  const [plays, setPlays] = useState(0);
  return (
    <button type="button" onClick={() => setPlays((n) => n + 1)} aria-label={t("BaunBaje logo. Play the animation again", "बाउनबाजेको लोगो। एनिमेसन फेरि चलाउनुहोस्")} className={`logo-motion block aspect-square overflow-hidden rounded-[22%] ${className}`}>
      {/* A new key restarts every animation together. */}
      <svg key={plays} viewBox="0 0 512 512" aria-hidden className="size-full">
        <path fill="#7f1d1d" d="M0 0h512v512H0z" />
        <g transform="translate(256 256) scale(.84) translate(-256 -257)">
          <g className="lm-zoom">
            {/* Placed so his head lies exactly where the logo's does. */}
            <g className="lm-priest" transform="translate(256 292) scale(.889) translate(-627 -440)">
              <circle cx="627" cy="520" r="330" fill="#96302a" />
              <path fill="#fff4dc" d="M285 1190C285 850 350 700 520 650L734 650C904 700 969 850 969 1190z" />
              <path fill="#c98250" d="M560 540h134v104c0 40-30 72-67 72s-67-32-67-72z" />
              <path fill="#f59a0b" d="M556 630C400 680 300 800 285 1190H420C420 900 480 760 600 720zM698 630C854 680 954 800 969 1190H834C834 900 774 760 654 720z" />
              <g className="lm-head">
                <path fill="#2b0c0a" d="M612 292C600 262 606 236 630 226C626 246 648 262 640 292z" />
                <circle cx="517" cy="446" r="27" fill="#c98250" />
                <circle cx="737" cy="446" r="27" fill="#c98250" />
                <path fill="#dd9a66" d="M627 282C700 282 736 334 736 412C736 512 690 590 627 590S518 512 518 412C518 334 554 282 627 282z" />
                <path stroke="#fbc04a" strokeWidth="9" strokeLinecap="round" d="M562 350h42M562 370h42M650 350h42M650 370h42" />
                <path fill="#c1090b" d="M627 322C631 340 638 354 638 368A11 11 0 0 1 616 368C616 354 623 340 627 322z" />
                <g fill="none" stroke="#3b2219" strokeWidth="7" strokeLinecap="round">
                  <path d="M558 452q22 16 44 0M652 452q22 16 44 0" />
                  <path d="M627 456v34q-8 8-14 4" stroke="#b56f3f" />
                  <path d="M604 548q23 14 46 0" stroke="#9c4a30" />
                </g>
                <path fill="#fffdf6" d="M552 424q26-22 54-6l-2 11q-26-12-50 5zM702 424q-26-22-54-6l2 11q26-12 50 5zM627 512C606 498 574 510 560 534C586 542 612 538 627 526C642 538 668 542 694 534C680 510 648 498 627 512z" />
              </g>
              <path fill="none" stroke="#5a2a16" strokeWidth="15" strokeLinecap="round" strokeDasharray="0 21" d="M548 640C552 760 600 800 627 812C654 800 702 760 706 640" />
              <path className="lm-left" fill="#dd9a66" d={HANDS.left} />
              <path className="lm-right" fill="#dd9a66" d={HANDS.right} />
              <path fill="#f59a0b" d="M285 1190C300 960 380 870 520 838C566 846 596 880 604 916C560 960 500 1010 480 1190zM969 1190C954 960 880 880 742 842C700 850 668 872 640 884C622 940 700 1020 774 1190z" />
              <path fill="none" stroke="#c1090b" strokeWidth="9" d="M520 851C560 860 584 888 591 916M742 855C706 862 676 880 652 896" />
              <path fill="#fff4dc" d="M604 916C560 960 500 1010 480 1190H774C700 1020 622 940 640 884z" />
            </g>
            <path className="lm-face" fill="#fff4dc" fillRule="evenodd" d={LOGO.head} />
            <path className="lm-bowl" fill="#f59a0b" d={LOGO.bowl} />
            <g className="lm-light"><path className="lm-flame" fill="#f59a0b" d={LOGO.flame} /></g>
          </g>
        </g>
      </svg>
    </button>
  );
}
