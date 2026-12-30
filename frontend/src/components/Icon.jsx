const SHAPES = {
  eye: (
    <>
      <path d="M1.5 8S4 3.8 8 3.8 14.5 8 14.5 8 12 12.2 8 12.2 1.5 8 1.5 8z" />
      <circle cx="8" cy="8" r="1.9" />
    </>
  ),
  eyeOff: (
    <>
      <path d="M1.5 8S4 3.8 8 3.8 14.5 8 14.5 8 12 12.2 8 12.2 1.5 8 1.5 8z" />
      <path d="M3 13L13 3" />
    </>
  ),
  alert: (
    <>
      <circle cx="8" cy="8" r="6" />
      <path d="M8 5v3.4M8 10.8v.1" />
    </>
  ),
  tasks: <path d="M2 4l1.2 1.2L5.4 3M2 11l1.2 1.2 2.2-2.2M8 4.2h6M8 11.2h6" />,
  dashedCircle: <circle cx="8" cy="8" r="6" strokeDasharray="2.4 2.3" />,
  halfCircle: (
    <>
      <circle cx="8" cy="8" r="6" />
      <path d="M8 4.8a3.2 3.2 0 0 1 0 6.4z" fill="currentColor" />
    </>
  ),
  clock: (
    <>
      <circle cx="8" cy="8" r="6" />
      <path d="M8 4.8V8l2.2 1.4" />
    </>
  ),
  check: (
    <>
      <circle cx="8" cy="8" r="6" />
      <path d="M5.5 8.2l1.7 1.7 3.3-3.6" />
    </>
  ),
  search: (
    <>
      <circle cx="7" cy="7" r="4.4" />
      <path d="M10.4 10.4L14 14" />
    </>
  ),
  inbox: <path d="M2 9.2h3l1 1.8h4l1-1.8h3M2 9.2L4 3h8l2 6.2V13H2z" />,
  plus: <path d="M8 3v10M3 8h10" />,
  chevron: <path d="M6 3.5L10.5 8 6 12.5" />,
  sort: <path d="M5 3v10M2.6 10.6L5 13l2.4-2.4M9.5 4.5H14M9.5 8H13M9.5 11.5H12" />,
  logout: <path d="M6.5 2.5H3v11h3.5M10 5l3 3-3 3M13 8H6.5" />,
};

export default function Icon({ name }) {
  return (
    <svg className="icon" viewBox="0 0 16 16" aria-hidden="true">
      {SHAPES[name]}
    </svg>
  );
}
