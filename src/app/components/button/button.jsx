import Button from "@mui/material/Button";

export default function TheButton({
  children,
  variant = "contained",
  ...props
}) {
  return (
    <Button
      variant={variant}
      sx={{
        color:
          variant === "contained"
            ? "var(--accent-contrast)"
            : "var(--text-color)",

        background:
          variant === "contained"
            ? "var(--accent-color2)"
            : "transparent",

        border:
          variant === "outlined" ? "1px solid var(--accent-color2)" : "none",

        fontSize: " clamp(11px, 3vw, 15px)",

        padding: "clamp(0.2rem, 2vw, .5rem) clamp(0.3rem, 2.5vw, .7rem)",

        textTransform: "none",

        ":hover": {
          filter: "brightness(0.94)",
        },
      }}
      {...props}
    >
      {children}
    </Button>
  );
}
