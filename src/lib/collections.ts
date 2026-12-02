export type Field = {
  name: string;
  label: string;
  type: "text" | "textarea" | "date" | "url" | "select" | "checkbox" | "number" | "image" | "video";
  options?: string[];
  required?: boolean;
  wide?: boolean;
  hint?: string;
};

export type Collection = {
  key: "posts" | "events" | "recordings" | "resources" | "board" | "links";
  model: "post" | "event" | "recording" | "resource" | "boardMember" | "obesityLink";
  title: string;
  singular: string;
  hint: string;
  columns: { name: string; label: string }[];
  orderBy: Record<string, "asc" | "desc">;
  fields: Field[];
};

export const COLLECTIONS: Record<string, Collection> = {
  links: {
    key: "links", model: "obesityLink", title: "Obesity resources", singular: "link",
    hint: "Links on the public Obesity Resources page. Links with the same group heading are shown together; lower sort numbers show first.",
    columns: [{ name: "group", label: "Group" }, { name: "title", label: "Title" }, { name: "sortOrder", label: "Order" }],
    orderBy: { group: "asc" },
    fields: [
      { name: "title", label: "Title", type: "text", required: true, wide: true },
      { name: "url", label: "Link", type: "url", required: true, wide: true, hint: "The full web address, starting with https://" },
      { name: "group", label: "Group heading", type: "text", required: true, hint: "For example Professional organizations, For patients, Guidelines" },
      { name: "sortOrder", label: "Sort order", type: "number", hint: "Lower numbers show first in their group." },
      { name: "description", label: "Short description", type: "textarea", wide: true, hint: "Optional. One or two sentences." },
    ],
  },
  posts: {
    key: "posts", model: "post", title: "News posts", singular: "news post",
    hint: "News and announcements on the News page, the home page and the Education Hub. Pinned posts stay at the top of the News page. Published posts are emailed to members automatically unless you untick the email box.",
    columns: [{ name: "publishedAt", label: "Date" }, { name: "title", label: "Title" }, { name: "status", label: "Status" }, { name: "pinned", label: "Pinned" }],
    orderBy: { publishedAt: "desc" },
    fields: [
      { name: "title", label: "Title", type: "text", required: true, wide: true },
      { name: "publishedAt", label: "Publish date", type: "date", required: true },
      { name: "status", label: "Status", type: "select", options: ["DRAFT", "PUBLISHED"] },
      { name: "body", label: "Post text", type: "textarea", required: true, wide: true, hint: "Plain text. Line breaks are kept." },
      { name: "image", label: "Image", type: "image", wide: true, hint: "JPG, PNG, GIF, or WebP, up to 4 MB. Shown on the post and in the member email." },
      { name: "imageAlt", label: "Image description", type: "text", wide: true, hint: "One sentence describing the image, for screen readers." },
      { name: "author", label: "Posted by", type: "text", hint: "Optional. For example the board member's name." },
      { name: "pinned", label: "Pin to the top of the News page", type: "checkbox" },
      { name: "emailMembers", label: "Email this post to members when it's published", type: "checkbox" },
    ],
  },
  events: {
    key: "events", model: "event", title: "Live events", singular: "event",
    hint: "Upcoming live webinars. Join links are shown only to signed-in members. New events are emailed to members automatically unless you untick the email box.",
    columns: [{ name: "startsAt", label: "Date" }, { name: "title", label: "Title" }, { name: "timeLabel", label: "Time" }],
    orderBy: { startsAt: "desc" },
    fields: [
      { name: "title", label: "Title", type: "text", required: true, wide: true },
      { name: "startsAt", label: "Date", type: "date", required: true },
      { name: "timeLabel", label: "Time", type: "text", hint: "For example 7:00 PM ET" },
      { name: "speaker", label: "Speaker", type: "text" },
      { name: "topic", label: "Topic", type: "text" },
      { name: "joinUrl", label: "Join or registration link", type: "url", wide: true },
      { name: "emailMembers", label: "Email members about this event when it's saved", type: "checkbox" },
    ],
  },
  recordings: {
    key: "recordings", model: "recording", title: "Recorded webinars", singular: "recording",
    hint: "Members watch these in the Education Hub and member area. Upload the video file, or paste a link if it's hosted elsewhere.",
    columns: [{ name: "airedOn", label: "Aired" }, { name: "title", label: "Title" }, { name: "topic", label: "Topic" }],
    orderBy: { airedOn: "desc" },
    fields: [
      { name: "title", label: "Title", type: "text", required: true, wide: true },
      { name: "airedOn", label: "Aired on", type: "date" },
      { name: "topic", label: "Topic", type: "text", required: true },
      { name: "label", label: "Length or label", type: "text", hint: "For example 58 min, 3-part series, Free CME" },
      { name: "videoFile", label: "Video file", type: "video", wide: true, hint: "MP4 works best in every browser. Uploads go straight to video storage, up to 5 GB. Members watch it on the site." },
      { name: "videoUrl", label: "Or a recording link", type: "url", wide: true, hint: "Only if the video lives elsewhere, such as an unlisted YouTube or Vimeo link or a CME platform page. An uploaded video is used first." },
      { name: "description", label: "Description", type: "textarea", wide: true },
    ],
  },
  resources: {
    key: "resources", model: "resource", title: "Resources", singular: "resource",
    hint: "CE links, documents, and handouts, grouped under headings.",
    columns: [{ name: "group", label: "Group" }, { name: "title", label: "Title" }, { name: "membersOnly", label: "Access" }],
    orderBy: { group: "asc" },
    fields: [
      { name: "title", label: "Title", type: "text", required: true, wide: true },
      { name: "group", label: "Group heading", type: "text", required: true },
      { name: "type", label: "Type", type: "select", options: ["LINK", "PDF", "DOC", "VIDEO"] },
      { name: "url", label: "Link or file URL", type: "url", wide: true, hint: "Upload files to Google Drive or similar and paste the share link." },
      { name: "description", label: "Description", type: "textarea", wide: true },
      { name: "membersOnly", label: "Members only", type: "checkbox" },
      { name: "sortOrder", label: "Sort order", type: "number", hint: "Lower numbers show first in their group." },
    ],
  },
  board: {
    key: "board", model: "boardMember", title: "Board of Directors", singular: "board member",
    hint: "Shown on the Board of Directors page, in sort order.",
    columns: [{ name: "sortOrder", label: "Order" }, { name: "name", label: "Name" }, { name: "title", label: "Board role" }],
    orderBy: { sortOrder: "asc" },
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "credentials", label: "Credentials", type: "text", hint: "For example MPAS, PA-C" },
      { name: "title", label: "Board role", type: "text", hint: "For example President, Treasurer, Director" },
      { name: "sortOrder", label: "Sort order", type: "number", hint: "Lower numbers show first." },
      { name: "image", label: "Photo", type: "image", wide: true, hint: "A square head-and-shoulders photo works best. JPG, PNG, GIF, or WebP, up to 4 MB." },
      { name: "bio", label: "Bio", type: "textarea", wide: true, hint: "Leave a blank line between paragraphs." },
    ],
  },
};
