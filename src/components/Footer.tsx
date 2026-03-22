const Footer = () => (
  <footer className="mt-8 py-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
    <span>© 2024 Lumina Learning. Powered by AI.</span>
    <div className="flex gap-4 sm:gap-6">
      <a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a>
      <a href="#" className="hover:text-foreground transition-colors">Terms of Service</a>
      <a href="#" className="hover:text-foreground transition-colors">API Status</a>
    </div>
  </footer>
);

export default Footer;
