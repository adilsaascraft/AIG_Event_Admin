type Props = {
  amount: number;
  className?: string;
};

function numberToWords(num: number): string {
  const a = [
    "", "one", "two", "three", "four", "five", "six",
    "seven", "eight", "nine", "ten", "eleven", "twelve",
    "thirteen", "fourteen", "fifteen", "sixteen",
    "seventeen", "eighteen", "nineteen",
  ];
  const b = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

  const inWords = (n: number): string => {
    if (n < 20) return a[n];
    if (n < 100) return b[Math.floor(n / 10)] + (n % 10 ? " " + a[n % 10] : "");
    if (n < 1000)
      return a[Math.floor(n / 100)] + " hundred" + (n % 100 ? " " + inWords(n % 100) : "");
    if (n < 100000)
      return inWords(Math.floor(n / 1000)) + " thousand" + (n % 1000 ? " " + inWords(n % 1000) : "");
    if (n < 10000000)
      return inWords(Math.floor(n / 100000)) + " lakh" + (n % 100000 ? " " + inWords(n % 100000) : "");
    return inWords(Math.floor(n / 10000000)) + " crore" + (n % 10000000 ? " " + inWords(n % 10000000) : "");
  };

  const [rupees, paisa] = num.toFixed(2).split(".");

  const words = `${inWords(Number(rupees))} rupees${
    Number(paisa) > 0 ? " and " + inWords(Number(paisa)) + " paisa" : ""
  } only`;

  return words.charAt(0).toUpperCase() + words.slice(1);
}

export default function AmountInWords({ amount, className }: Props) {
  if (!amount && amount !== 0) return null;

  return (
    <p className={`text-xs text-gray-600 leading-relaxed italic ${className || ""}`}>
      {numberToWords(amount)}
    </p>
  );
}