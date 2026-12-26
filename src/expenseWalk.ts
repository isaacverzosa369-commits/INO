import type { Transaction } from "./domain";
// Manila pedestrian route via OSRM (routing.openstreetmap.de/routed-foot).
// © OpenStreetMap contributors, ODbL https://www.openstreetmap.org/copyright
// Keep the full geometry so playback and scrubbing need no routing requests.
export const expenseWalkRoute: readonly (readonly [number, number])[] = [
  [14.581799, 120.976909],
  [14.581855, 120.976916],
  [14.581887, 120.976971],
  [14.581919, 120.977024],
  [14.581903, 120.97708],
  [14.581849, 120.977114],
  [14.581995, 120.977381],
  [14.582364, 120.977171],
  [14.582415, 120.977263],
  [14.58243, 120.977261],
  [14.582445, 120.977263],
  [14.582459, 120.97727],
  [14.58247, 120.977281],
  [14.582478, 120.977295],
  [14.582481, 120.977311],
  [14.58248, 120.977327],
  [14.582474, 120.977342],
  [14.582465, 120.977354],
  [14.582658, 120.977701],
  [14.58291, 120.978155],
  [14.58293, 120.978195],
  [14.58307, 120.978445],
  [14.583308, 120.978874],
  [14.583436, 120.979105],
  [14.583491, 120.979204],
  [14.58359, 120.979382],
  [14.583673, 120.979532],
  [14.583733, 120.97964],
  [14.583789, 120.979742],
  [14.583886, 120.979936],
  [14.583892, 120.979947],
  [14.583906, 120.979975],
  [14.584282, 120.979743],
  [14.584294, 120.979734],
  [14.584417, 120.979642],
  [14.584542, 120.979478],
  [14.584625, 120.979293],
  [14.584689, 120.979121],
  [14.584708, 120.979044],
  [14.584717, 120.97898],
  [14.584716, 120.978917],
  [14.584711, 120.978854],
  [14.584685, 120.978793],
  [14.584602, 120.978653],
  [14.584654, 120.978605],
  [14.584683, 120.97858],
  [14.58472, 120.978534],
  [14.584756, 120.978488],
  [14.584792, 120.978442],
  [14.584816, 120.978412],
  [14.584833, 120.978423],
  [14.584869, 120.978466],
  [14.584891, 120.978435],
  [14.584918, 120.978409],
  [14.584975, 120.978367],
  [14.585029, 120.978354],
  [14.585709, 120.978284],
  [14.585759, 120.978274],
  [14.585807, 120.978263],
  [14.585854, 120.978249],
  [14.585903, 120.978227],
  [14.585916, 120.978216],
  [14.585972, 120.978277],
  [14.586129, 120.978128],
  [14.586278, 120.97799],
  [14.586356, 120.977921],
  [14.586415, 120.977869],
  [14.586479, 120.977791],
  [14.5865, 120.977771],
  [14.586555, 120.977726],
  [14.586589, 120.977696],
  [14.586682, 120.977877],
  [14.586959, 120.978386],
  [14.587204, 120.978167],
  [14.587173, 120.978122],
  [14.587092, 120.978006],
  [14.586907, 120.977739],
  [14.586903, 120.977715],
  [14.586912, 120.977696],
  [14.587114, 120.977531],
  [14.587141, 120.97751],
  [14.586994, 120.9773],
  [14.587248, 120.977079],
  [14.587512, 120.976848],
  [14.587906, 120.976507],
  [14.587534, 120.975976],
  [14.587469, 120.975883],
  [14.587151, 120.975415],
  [14.587033, 120.975246],
  [14.587109, 120.975176],
  [14.587493, 120.974822],
  [14.587558, 120.974763],
  [14.588066, 120.974293],
  [14.58823, 120.974135],
  [14.588257, 120.974171],
  [14.588308, 120.974229],
  [14.588478, 120.974427],
  [14.588444, 120.974456],
  [14.588401, 120.97449],
  [14.588327, 120.974551],
  [14.588333, 120.974561],
  [14.588335, 120.974573],
  [14.588334, 120.974585],
  [14.588329, 120.974595],
  [14.588322, 120.974604],
  [14.588398, 120.974689],
  [14.588429, 120.974727],
  [14.588451, 120.974753],
  [14.58847, 120.974773],
  [14.588451, 120.974753],
  [14.588429, 120.974727],
  [14.588398, 120.974689],
  [14.588322, 120.974604],
  [14.588329, 120.974595],
  [14.588334, 120.974585],
  [14.588335, 120.974573],
  [14.588333, 120.974561],
  [14.588327, 120.974551],
  [14.588401, 120.97449],
  [14.588444, 120.974456],
  [14.588478, 120.974427],
  [14.588308, 120.974229],
  [14.588257, 120.974171],
  [14.58823, 120.974135],
  [14.588485, 120.973905],
  [14.588552, 120.973845],
  [14.58859, 120.973811],
  [14.589108, 120.974404],
  [14.589582, 120.974927],
  [14.589615, 120.974962],
  [14.58984, 120.974756],
  [14.590022, 120.974588],
  [14.590338, 120.974293],
  [14.590397, 120.97424],
  [14.590458, 120.974185],
  [14.590496, 120.974151],
  [14.590925, 120.973752],
  [14.590978, 120.973705],
  [14.59105, 120.973642],
  [14.5911, 120.973595],
  [14.591305, 120.973402],
  [14.5911, 120.973595],
  [14.59105, 120.973642],
  [14.591464, 120.97409],
  [14.591528, 120.97416],
  [14.59155, 120.974184],
  [14.592076, 120.974719],
  [14.592449, 120.975109],
  [14.592586, 120.975253],
  [14.592967, 120.975656],
  [14.593107, 120.975808],
  [14.593432, 120.976169],
  [14.593577, 120.97633],
  [14.593632, 120.976391],
  [14.593823, 120.976617],
  [14.593866, 120.976648],
  [14.593909, 120.976713],
  [14.593945, 120.976778],
  [14.593977, 120.977076],
  [14.593979, 120.977129],
  [14.593916, 120.977153],
  [14.593538, 120.977437],
  [14.59357, 120.97748],
  [14.593587, 120.977507],
  [14.59359, 120.97753],
  [14.593613, 120.977523],
  [14.593758, 120.977464],
  [14.594067, 120.977353],
  [14.594045, 120.977187],
  [14.594035, 120.977112],
  [14.594015, 120.976965],
  [14.594069, 120.976947],
  [14.594474, 120.976795],
  [14.594514, 120.977035],
  [14.594585, 120.977432],
  [14.594683, 120.977403],
  [14.59472, 120.977647],
  [14.594731, 120.977676],
  [14.594748, 120.977702],
  [14.59477, 120.977724],
  [14.594796, 120.977742],
  [14.594823, 120.977752],
  [14.594851, 120.977758],
  [14.59488, 120.977757],
  [14.594908, 120.977751],
  [14.594927, 120.977741],
  [14.594945, 120.977724],
  [14.595199, 120.977576],
  [14.595271, 120.977534],
  [14.596308, 120.976931],
  [14.596533, 120.976801],
  [14.596555, 120.976791],
  [14.59658, 120.976776],
  [14.596548, 120.976719],
  [14.596565, 120.97671],
  [14.596982, 120.976478],
  [14.597008, 120.976464],
  [14.597026, 120.976451],
  [14.597041, 120.976436],
  [14.597052, 120.976418],
  [14.597057, 120.976397],
  [14.597057, 120.976361],
  [14.597136, 120.976319],
  [14.597221, 120.976385],
  [14.597356, 120.976647],
  [14.59754, 120.976999],
  [14.597557, 120.977028],
  [14.59758, 120.977053],
  [14.597608, 120.977038],
  [14.597991, 120.976822],
  [14.598409, 120.976604],
  [14.598649, 120.976531],
  [14.598827, 120.976465],
  [14.598967, 120.976413],
  [14.599678, 120.97615],
  [14.599781, 120.976073],
  [14.599923, 120.975968],
  [14.600129, 120.976248],
  [14.600004, 120.976484],
  [14.599798, 120.976907],
  [14.59975, 120.97705],
  [14.599998, 120.977096],
  [14.600155, 120.977117],
  [14.600171, 120.977119],
  [14.600291, 120.977138],
  [14.6003, 120.977139],
  [14.600379, 120.97715],
  [14.600174, 120.977958],
  [14.600543, 120.978059],
  [14.601029, 120.978211],
  [14.6015, 120.978367],
  [14.60142, 120.978671],
  [14.601307, 120.979149],
  [14.601231, 120.979518],
  [14.601211, 120.979573],
  [14.600992, 120.979812],
  [14.600923, 120.97985],
];

// Original demo payment times, paired with their snapped pedestrian waypoints.
const stops = [0, 33, 75, 108, 140, 151, 215, 236];
const times = [0, 2, 4, 6, 8, 10, 13, 16].map((t) => t / 16);

// Distance along the street, using a local projection at Manila's latitude.
const distance = [0];
for (let i = 1; i < expenseWalkRoute.length; i++) {
  const [lat, lon] = expenseWalkRoute[i];
  const [prevLat, prevLon] = expenseWalkRoute[i - 1];
  distance.push(
    distance[i - 1] +
      Math.hypot(
        lat - prevLat,
        (lon - prevLon) * Math.cos((lat * Math.PI) / 180),
      ),
  );
}
export function expenseWalkPayments(date: string) {
  const day = Number(date.slice(-2)) || 18;
  const extra = day === 18 ? 0 : (day % 4) * 100;
  return [
    {
      id: 1,
      merchant: "Luneta Kape",
      category: "Food & drink",
      cents: 680 + extra,
      index: stops[1],
      progress: times[1],
    },
    {
      id: 2,
      merchant: "Maynila Paper Co.",
      category: "Shopping",
      cents: 3890 + extra,
      index: stops[2],
      progress: times[2],
    },
    {
      id: 3,
      merchant: "Mesa sa Intramuros",
      category: "Food & drink",
      cents: 2240 + extra,
      index: stops[3],
      progress: times[3],
    },
    {
      id: 4,
      merchant: "Intramuros Studio",
      category: "Leisure",
      cents: 1800 + extra,
      index: stops[4],
      progress: times[4],
    },
    {
      id: 5,
      merchant: "Pan de Beaterio",
      category: "Food & drink",
      cents: 720 + extra,
      index: stops[5],
      progress: times[5],
    },
    {
      id: 6,
      merchant: "Binondo Noodles",
      category: "Food & drink",
      cents: 2890 + extra,
      index: stops[6],
      progress: times[6],
    },
    {
      id: 7,
      merchant: "Ongpin Tea House",
      category: "Food & drink",
      cents: 1210 + extra,
      index: stops[7],
      progress: times[7],
    },
  ];
}
export function walkPosition(progress: number) {
  const elapsed = Math.max(0, Math.min(1, progress));
  const leg = times.findIndex((t) => t > elapsed);
  let index = stops.at(-1)!;
  let fraction = 0;
  if (leg !== -1) {
    index = stops[leg - 1];
    const end = stops[leg];
    const portion = (elapsed - times[leg - 1]) / (times[leg] - times[leg - 1]);
    const target =
      distance[index] + portion * (distance[end] - distance[index]);
    while (index < end - 1 && distance[index + 1] <= target) index++;
    fraction =
      (target - distance[index]) / (distance[index + 1] - distance[index]);
  }
  const a = expenseWalkRoute[index],
    b = expenseWalkRoute[Math.min(index + 1, expenseWalkRoute.length - 1)];
  const coordinate = [
    a[0] + (b[0] - a[0]) * fraction,
    a[1] + (b[1] - a[1]) * fraction,
  ];
  const travelled =
    distance[index] +
    (distance[index + 1] === undefined
      ? 0
      : (distance[index + 1] - distance[index]) * fraction);
  return {
    coordinate,
    index,
    routeFraction: travelled / distance[distance.length - 1],
  };
}
export function expenseWalkFrame(date: string, progress: number) {
  const elapsed = Math.max(0, Math.min(1, progress));
  const { coordinate, index } = walkPosition(elapsed);
  const payments = expenseWalkPayments(date).filter(
    (p) => p.progress <= elapsed,
  );
  const minutes = 9 * 60 + 15 + Math.round(elapsed * 685);
  return {
    coordinate,
    path: [...expenseWalkRoute.slice(0, index + 1), coordinate],
    payments,
    total: payments.reduce((sum, p) => sum + p.cents, 0),
    time: `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`,
  };
}

export function purchaseWalk(date: string, records: Transaction[]) {
  const items = records
    .filter((x) => x.kind === "expense" && x.date === date && x.pin)
    .reverse()
    .sort((a, b) => a.pin!.time.localeCompare(b.pin!.time));
  if (!items.length) return null;
  const route = items.map((x) => [x.pin!.lat, x.pin!.lon] as const);
  const payments = items.map((x, index) => ({
    id: index + 1,
    merchant: x.note || x.category,
    category: x.category,
    cents: x.amount,
    index,
    progress: index / items.length,
  }));

  return {
    route,
    payments,

    start: items[0].pin!.time,
    end: items.at(-1)!.pin!.time,
    frame(progress: number) {
      const index = Math.min(
        items.length - 1,
        Math.floor(Math.max(0, progress) * items.length),
      );
      const reached = payments.slice(0, index + 1);
      return {
        coordinate: route[index],
        path: [],
        payments: reached,
        total: reached.reduce((sum, p) => sum + p.cents, 0),
        time: items[index].pin!.time,
      };
    },
  };
}
export type PurchaseWalk = ReturnType<typeof purchaseWalk>;

// One replay beat per purchase. The timeline advances while the trip clock rests.
export function replayCue(
  value: number,
  payments: readonly { progress: number }[],
  saved: boolean,
) {
  const n = payments.length;
  const scaled = Math.min(1, Math.max(0, value)) * n;
  const index = Math.min(n - 1, Math.floor(scaled));
  const duration = saved ? 3400 : 4500;
  const ms = (scaled - index) * duration;
  const travel = saved ? 1150 : 2050;
  const smooth = (x: number) => {
    const t = Math.max(0, Math.min(1, x));
    return t * t * (3 - 2 * t);
  };
  const intro = index === 0 ? smooth(ms / 950) : 1;
  const from = payments[index - 1]?.progress ?? 0;
  const to = payments[index].progress;
  const start = index === 0 && !saved ? 850 : 0;
  const phase = Math.max(0, Math.min(1, (ms - start) / (travel - start)));
  // Short acceleration ramps keep the middle of each street at walking speed.
  const ramp = 0.18;
  const eased =
    phase < ramp
      ? (phase * phase) / (2 * ramp)
      : phase > 1 - ramp
        // Mirror the acceleration ramp about the unnormalized travel distance.
        ? 1 - ramp - (1 - phase) ** 2 / (2 * ramp)
        : phase - ramp / 2;
  const position =
    saved || phase === 1 ? to : from + ((to - from) * eased) / (1 - ramp);
  const age = ms - travel;
  const done = value >= 1;
  const count = index + Number(age >= 0);
  return {
    index,
    position,
    intro,
    count,
    done,
    expanded: age >= 0 && age < 1800 && !done,
    paid: age >= 520 || done,
    focus: smooth((age + 220) / 740) * (1 - smooth((age - 1550) / 720)),
    marker: (index + travel / duration) / n,
  };
}
