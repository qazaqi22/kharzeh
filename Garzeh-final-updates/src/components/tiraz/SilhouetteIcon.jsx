
const shapes = {
    "A-line":
      "M33 9L24 15L30 32L13 77Q40 82 67 77L50 32L56 15L47 9Q40 20 33 9Z",
  
    Princess:
      "M33 9L24 15L31 34Q18 48 5 77Q40 85 75 77Q62 48 49 34L56 15L47 9Q40 20 33 9Z",
  
    "Straight dress":
      "M33 9L24 15L28 34L26 78L54 78L52 34L56 15L47 9Q40 20 33 9Z",
  
    "Wide traditional dress":
      "M33 9L17 15L5 40L17 46L24 33L10 78L70 78L56 33L63 46L75 40L63 15L47 9Q40 20 33 9Z",
  
    "Modern embroidered dress":
      "M33 9L24 15L31 34L20 65Q40 69 60 65L49 34L56 15L47 9Q40 20 33 9Z",
  
    Mermaid:
      "M33 9L24 15L32 33Q24 43 33 59Q29 69 12 78Q40 83 68 78Q51 69 47 59Q56 43 48 33L56 15L47 9Q40 20 33 9Z",
  
    Empire:
      "M33 9L24 15L29 26L10 78Q40 83 70 78L51 26L56 15L47 9Q40 20 33 9Z",
  
    Kaftan:
      "M33 9L15 14L3 43L15 50L20 38L17 78L63 78L60 38L65 50L77 43L65 14L47 9Q40 20 33 9Z",
  };
  
  export function SilhouetteIcon({ silhouette, ...props }) {
    return (
      <svg
        viewBox="0 0 80 88"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
        aria-hidden="true"
        {...props}
      >
        <path
          d={shapes[silhouette] || shapes["A-line"]}
          fill="currentColor"
          fillOpacity=".06"
        />
  
        {silhouette === "Princess" && (
          <path d="M31 34Q40 38 49 34" />
        )}
  
        {silhouette === "Empire" && (
          <path d="M29 26Q40 29 51 26" />
        )}
  
        {[
          "Wide traditional dress",
          "Modern embroidered dress",
          "Kaftan",
        ].includes(silhouette) && (
          <path d="M34 20L40 26L46 20L40 14ZM34 30L40 36L46 30L40 24Z" />
        )}
  
        {silhouette === "Kaftan" && (
          <path d="M40 36V76" />
        )}
      </svg>
    );
  }
  