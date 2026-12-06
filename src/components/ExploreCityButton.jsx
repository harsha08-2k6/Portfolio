import './ExploreCityButton.css'

export default function ExploreCityButton() {
  return (
    <a
      href="/city/"
      target="_blank"
      rel="noopener noreferrer"
      className="explore-city-btn"
      aria-label="Explore 3D City (opens in a new tab)"
    >
      <span className="explore-city-icon-wrap" aria-hidden="true">
        <svg
          className="explore-city-logo"
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Isometric 3D City Skyline: center tower, left block, right block + exploration beacon */}
          {/* Center tall isometric tower */}
          <path
            d="M12 4.5L16 6.8V16.2L12 18.5L8 16.2V6.8L12 4.5Z"
            fill="currentColor"
            fillOpacity="0.12"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M8 6.8L12 9.1L16 6.8M12 9.1V18.5"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          {/* Left miniature isometric building */}
          <path
            d="M5.5 11.2L8 9.8V16.2L5.5 17.6L3 16.2V12.6L5.5 11.2Z"
            fill="currentColor"
            fillOpacity="0.08"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          {/* Right miniature isometric building */}
          <path
            d="M18.5 11.2L21 12.6V16.2L18.5 17.6L16 16.2V9.8L18.5 11.2Z"
            fill="currentColor"
            fillOpacity="0.08"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          {/* Subtle exploration beacon cue above skyline */}
          <circle
            className="explore-city-beacon"
            cx="12"
            cy="2.3"
            r="1.3"
            fill="var(--mint, #78ED95)"
          />
        </svg>
      </span>

      <span className="explore-city-label">Explore 3D City</span>

      <svg
        className="explore-city-arrow"
        viewBox="0 0 24 24"
        width="14"
        height="14"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M7 17L17 7" />
        <path d="M8 7H17V16" />
      </svg>
    </a>
  )
}
