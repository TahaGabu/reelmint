const TEST_REWARDED_UNIT = "ca-app-pub-3940256099942544/5224354917";
const LIVE_REWARDED_UNIT = "ca-app-pub-6352389716891730/5096310666";

const UNIT =
  process.env.EXPO_PUBLIC_ADMOB_REWARDED_UNIT_ID?.trim() ||
  (__DEV__ ? TEST_REWARDED_UNIT : LIVE_REWARDED_UNIT);

/** Debug builds play Google's sample ad. Release builds play the Free credit unit. */
export const usingTestAds = UNIT === TEST_REWARDED_UNIT;

type AdsModule = typeof import("react-native-google-mobile-ads");

let ready: Promise<AdsModule> | null = null;

function loadAds(): Promise<AdsModule> {
  if (!ready) {
    ready = (async () => {
      const ads = require("react-native-google-mobile-ads") as AdsModule;
      try {
        await ads.AdsConsent.gatherConsent();
      } catch {
        /* Consent is not required in every country, and some devices have no Google Play services. */
      }
      await ads.default().setRequestConfiguration({
        maxAdContentRating: ads.MaxAdContentRating.T,
        tagForChildDirectedTreatment: false,
        tagForUnderAgeOfConsent: false,
      });
      await ads.default().initialize();
      return ads;
    })().catch((error: unknown) => {
      ready = null;
      throw error;
    });
  }
  return ready;
}

/** Resolves true only after the ad network reports the ad was watched to the end. */
export function showRewardedAd(): Promise<boolean> {
  return new Promise((resolve, reject) => {
    loadAds()
      .then((ads) => {
        const ad = ads.RewardedAd.createForAdRequest(UNIT, { requestNonPersonalizedAdsOnly: true });
        let earned = false;
        let settled = false;
        const unsub: (() => void)[] = [];
        const finish = (value: boolean) => {
          if (settled) return;
          settled = true;
          unsub.forEach((stop) => stop());
          resolve(value);
        };
        const fail = () => {
          if (settled) return;
          settled = true;
          unsub.forEach((stop) => stop());
          reject(new Error("The ad could not load. Check your connection and try again. No credit was added."));
        };
        unsub.push(
          ad.addAdEventListener(ads.RewardedAdEventType.LOADED, () => {
            ad.show().catch(fail);
          }),
          ad.addAdEventListener(ads.RewardedAdEventType.EARNED_REWARD, () => {
            earned = true;
          }),
          ad.addAdEventListener(ads.AdEventType.CLOSED, () => finish(earned)),
          ad.addAdEventListener(ads.AdEventType.ERROR, fail),
        );
        ad.load();
      })
      .catch(() => {
        reject(new Error("Ads are unavailable on this device right now. You can keep clips you already made, and try again later."));
      });
  });
}
