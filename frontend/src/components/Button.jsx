const Button = ({ children, variant = "primary", className="", ...props }) => {
  const baseStyle = "px-4 py-2 rounded transition font-medium";
  const styles = {
    primary: "bg-gray-300 hover:bg-green-500 text-black",
    danger: "bg-gray-300 border-red-300 hover:bg-red-500",
    ghost: "bg-transparent border-gray-300 hover:bg-blue-400",
  };

  return (
    <button
      className={`${(baseStyle)} ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
