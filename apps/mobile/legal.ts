export type LegalDoc = { title: string; updated: string; sections: { heading: string; body: string }[] };

export const PRIVACY: LegalDoc = {
  title: "Privacy Policy",
  updated: "25 November 2026",
  sections: [
    {
      heading: "No account needed",
      body: "AI Video Generator does not ask for your name, email, phone number, or any login. The app contains no analytics SDK of our own.",
    },
    {
      heading: "What leaves your device",
      body: "When you tap Generate, the prompt you typed and the frame shape you picked are sent from your device to Replicate, Inc., the service that runs the video model. Replicate processes the prompt to make the clip and handles it under its own privacy policy at replicate.com/privacy. Do not type personal or confidential information into a prompt.",
    },
    {
      heading: "What stays on your device",
      body: "Finished clips, your library list, and your credit balance are stored only on this device. We do not upload your clips anywhere.",
    },
    {
      heading: "Advertising",
      body: "Your first clip is free. After that you can watch a rewarded ad to earn one credit, and you can watch more ads to save more credits. A credit is added only if you watch the ad to the end. You can close an ad early, and closing early adds nothing. Ads are served by Google AdMob. Google may receive your device’s advertising identifier and technical data such as the ad unit and approximate location, under Google’s own privacy policy at policies.google.com/privacy. AI Video Generator asks for non-personalised ads. In regions that require a choice, the app shows Google’s consent form before the first ad. There are no purchases inside the app.",
    },
    {
      heading: "Reports and support messages",
      body: "If you report a clip or send a support message, we receive the reason you chose, your note, and, for a clip report, the prompt and clip id. We use this only to review content and fix problems, and we do not sell or share it.",
    },
    {
      heading: "Deleting your data",
      body: "Open Settings and tap Delete all clips to erase every clip and the library from this device. Uninstalling the app removes everything it stored.",
    },
    {
      heading: "Children",
      body: "AI Video Generator is not directed at children under 13 and does not knowingly collect data from them.",
    },
    {
      heading: "Changes",
      body: "If this policy changes, the date at the top changes too, and the new version appears in the app and on our website.",
    },
  ],
};

export const TERMS: LegalDoc = {
  title: "Terms of Use",
  updated: "25 November 2026",
  sections: [
    {
      heading: "The service",
      body: "AI Video Generator turns a short text prompt into a 5-second AI-generated video clip. The first clip on a device is free. After that, each clip costs 1 credit. You earn a credit by watching a rewarded ad to the end, and credits stay on the device until you use them.",
    },
    {
      heading: "What you may not create",
      body: "Do not request sexual or nude content, anything involving minors, real people without their consent, hate, harassment, violence meant to shock, or anything illegal. Such prompts are blocked, and the model's own safety filter always stays on.",
    },
    {
      heading: "AI-generated content",
      body: "Clips are made by an AI model and can be inaccurate, strange, or different from your prompt. Label them as AI-generated when you publish them, and you are responsible for how you use them.",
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
  sections: [
    { heading: "Make", body: "Landscapes, products, abstract motion, animals, original characters, moods, and cinematic scenes." },
    {
      heading: "Do not make",
      body: "Sexual content, anything with minors in an unsafe context, self-harm, graphic violence, hate, real public figures or private people, or scenes meant to deceive.",
    },
    { heading: "Write better prompts", body: "Describe one shot: the subject, the place, the light, and how the camera moves. Add 'no text' for clean frames." },
  ],
};
