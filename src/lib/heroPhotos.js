import work1_320 from "../assets/hero/1-320.webp";
import work1_640 from "../assets/hero/1-640.webp";
import work1_960 from "../assets/hero/1-960.webp";
import work2_320 from "../assets/hero/2-320.webp";
import work2_640 from "../assets/hero/2-640.webp";
import work2_960 from "../assets/hero/2-960.webp";
import work3_320 from "../assets/hero/3-320.webp";
import work3_640 from "../assets/hero/3-640.webp";
import work3_960 from "../assets/hero/3-960.webp";
import work4_320 from "../assets/hero/4-320.webp";
import work4_640 from "../assets/hero/4-640.webp";
import work4_960 from "../assets/hero/4-960.webp";
import work5_320 from "../assets/hero/5-320.webp";
import work5_640 from "../assets/hero/5-640.webp";
import work5_960 from "../assets/hero/5-960.webp";
import work6_320 from "../assets/hero/10-320.webp";
import work6_640 from "../assets/hero/10-640.webp";
import work6_960 from "../assets/hero/10-960.webp";
import work7_320 from "../assets/hero/7-320.webp";
import work7_640 from "../assets/hero/7-640.webp";
import work7_960 from "../assets/hero/7-960.webp";
import work8_320 from "../assets/hero/8-320.webp";
import work8_640 from "../assets/hero/8-640.webp";
import work8_960 from "../assets/hero/8-960.webp";
import solusi from "../assets/hero/panto.mp4";

const photo = (small, medium, large, z, rate) => ({
  src: small,
  srcSet: `${small} 320w, ${medium} 640w, ${large} 960w`,
  z,
  rate,
});

export const workPhotos = [
  photo(work1_320, work1_640, work1_960, 1.85, 1.5),
  photo(work2_320, work2_640, work2_960, 1.92, 1.9),
  photo(work3_320, work3_640, work3_960, 1.98, 1.7),
  photo(work4_320, work4_640, work4_960, 2.04, 2.1),
  photo(work5_320, work5_640, work5_960, 2.08, 1.6),
  photo(work6_320, work6_640, work6_960, 2.13, 1.95),
  photo(work7_320, work7_640, work7_960, 2.17, 1.8),
  photo(work8_320, work8_640, work8_960, 2.22, 2.2),
];

export const solusiPhoto = solusi;
