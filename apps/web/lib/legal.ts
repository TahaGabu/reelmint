export type LegalDoc = { title: string; updated: string; intro: string; sections: { heading: string; body: string }[] };

export const PRIVACY: LegalDoc = {
  title: "Privacy Policy",
  updated: "25 November 2026",
  intro: "This policy covers the AI Video Generator website and the AI Video Generator Android app.",
  sections: [
    {
      heading: "No account needed",
      body: "AI Video Generator does not ask for your name, email, phone number, or any login. We do not use an analytics tool of our own.",
    },
    {
      heading: "What leaves your device",
      body: "When you generate a video, the prompt you typed and the frame shape you picked are sent to Replicate, Inc., the service that runs the video model. On the website the request passes through our server unchanged. The Android app sends it to Replicate directly. Replicate processes the prompt to make the clip and handles it under its own privacy policy at replicate.com/privacy. Do not type personal or confidential information into a prompt.",
    },
    {
      heading: "What stays on your device",
      body: "Finished clips, your library, and your credit balance are stored only in your browser or on your phone. We do not keep copies of your clips.",
    },
    {
      heading: "Advertising",
      body: "Your first clip is free. After that, each clip costs 1 credit. On the website, you earn a credit by watching a 15-second AI Video Generator message to the end. You can close it early, and closing early adds nothing. That message is ours. It does not come from an outside ad network, and it does not set an advertising cookie. In the Android app, the same credit is earned from a Google AdMob rewarded ad. Google may receive the device’s advertising identifier under policies.google.com/privacy. The app asks for non-personalised ads and shows Google’s consent form where a choice is required. There are no purchases.",
    },
    {
      heading: "Reports and support messages",
      body: "If you report a clip or send a support message, we receive the reason you chose, your note, and, for a clip report, the prompt and clip id. We use this only to review content and fix problems, and we never sell or share it.",
    },
    {
      heading: "Deleting your data",
      body: "On the website, open Library and choose Delete all. In the app, open Settings and tap Delete all clips. Clearing site data or uninstalling the app removes everything AI Video Generator stored on your device.",
    },
    {
      heading: "Children",
      body: "AI Video Generator is not directed at children under 13 and does not knowingly collect data from them.",
    },
    {
      heading: "Changes",
      body: "If this policy changes, we update the date at the top of this page and in the app.",
    },
  ],
};

export const TERMS: LegalDoc = {
  title: "Terms of Use",
  updated: "25 November 2026",
  intro: "By using AI Video Generator on the web or on Android you agree to these terms.",
  sections: [
    {
      heading: "The service",
      body: "AI Video Generator turns a short text prompt into a 5-second AI-generated video clip. The first clip on a device is free. After that, each clip costs 1 credit. You earn a credit by watching a short ad to the end, and credits stay on the device until you use them.",
    },
    {
      heading: "What you may not create",
      body: "Do not request sexual or nude content, anything involving minors, real people without their consent, hate, harassment, violence meant to shock, or anything illegal. Such prompts are blocked, and the model's own safety filter always stays on.",
    },
    {
      heading: "AI-generated content",
      body: "Clips are made by an AI model and can be inaccurate, strange, or different from your prompt. Label them as AI-generated when you publish them. You are responsible for how you use them.",
    },
    {
      heading: "Reporting",
      body: "Use Report on any clip to flag content that breaks these rules. We review every report.",
    },
    {
      heading: "No warranty",
      body: "The service is provided as is. Generation can fail or be unavailable. A clip that fails, or that you cancel, returns the credit. Closing an ad early does not.",
    },
  ],
};

export const GUIDELINES: LegalDoc = {
  title: "Content Guidelines",
  updated: "25 November 2026",
  intro: "AI Video Generator is for creative, safe short videos. These rules apply to every prompt.",
  sections: [
    { heading: "Make", body: "Landscapes, products, abstract motion, animals, original characters, moods, and cinematic scenes." },
    {
      heading: "Do not make",
      body: "Sexual content, anything with minors in an unsafe context, self-harm, graphic violence, hate, real public figures or private people, or scenes meant to deceive.",
    },
    { heading: "Write better prompts", body: "Describe one shot: the subject, the place, the light, and how the camera moves. Add 'no text' for clean frames." },
  ],
};
