// Published design packages. Legacy saved prices are shown at the approved rate.
(function (root) {
  const packages = {
    logo: {price:13500, old:[5600,8000], time:'24 hours', files:'One logo concept, colour and black-and-white versions, transparent PNG and PDF.'},
    flyer: {price:8500, old:[3500,5000], time:'24 hours', files:'One promotional flyer or poster, PNG and print-ready PDF.'},
    'social-post': {price:4500, old:[2800,4000], time:'24 hours', files:'One platform-sized social graphic, ready-to-upload PNG.'},
    'social-pack': {price:45000, old:[24500,35000], time:'5 days', files:'Ten coordinated posts, delivered as ten individual PNG files.'},
    'business-card': {price:6500, old:[3500,5000], time:'24 hours', files:'One double-sided card with QR code, print-ready PDF and PNG preview.'},
    'brand-kit': {price:75000, old:[42000,60000], time:'10 days', files:'Logo suite, colour palette, typography recommendations and PDF brand guidelines.'}
  };
  const normalize = item => {
    const pack = packages[item?.slug];
    if (!pack) return item;
    const result = {...item};
    if (pack.old.includes(Number(result.launch_price))) result.launch_price = pack.price;
    if (pack.old.includes(Number(result.standard_price))) result.standard_price = pack.price;
    return result;
  };
  root.CREOVATE_PRICES = {packages, normalize};
})(globalThis);
