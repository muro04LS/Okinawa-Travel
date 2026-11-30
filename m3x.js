/* m3x.js : 3Dマップの追加（道に沿ったルートと運転の距離・時間） index.html の 3Dマップができたあとに import("./m3x.js") で読まれ、default の関数に 3Dマップの中身（x）を受け取る。 このファイルがない・壊れているときは、3Dマップは今までどおり（行き先を結ぶ曲線）で動く。 コメントは囲み形だけ・文はセミコロンで終える書き方なので、運ぶ途中で改行が消えても動く。 */ /* ① 道の形：OpenStreetMap の道路データを OSRM で経路検索し、12m の誤差で間引いたもの（2026-11-30 作成） s：緯度・経度（1e-5度）の差を5ビットずつ文字にしたもの、n：点の数、c：検算値、km・min：OSRM の距離と時間 */

const ROUTES = {
  days: [
    {
      legs: [
        {
          s: "uh55EeqdlYM4K2HQmLdBaC8XyC3IkBzCuMeJwKcK2X2GgMuHmIsM4KuD4EgHsXoFeLcEkFaGwBmCgC6kD9cD1FoDaYqlBmDuCaEeBiSwBkfBUAuGsLmEiIwJ0EcRJgJ-uCcVuSaL0T2SsSeUu90mBioBiiBkYcGyFiEcIuBaKZ2GbFqRL4LiJ4_cB8sBRyCxE1ClC",
          n: 50,
          c: 606314,
          km: 11.9,
          min: 20,
        },
        {
          s: "qrkaFi3slY2CmCeFlI0CrB4CKoEqEoK4O4LhKwVa_0CwHyG29sDoI2X09qJeQ0N07iNeP4O0Y4KmGeSuFyR4BkUeFwHyCaQuI2HaBhFecBfC4E3I2MrBuGE0EaCiGqIyOY2HTeNuNcSaFiKmGoSmOsToNkLwFuCpBcNSeQXiIvJs_nBqLgBsHeCwFwR274GyXAqJrFeVnDoUmHcEeUuUisB2X2NmMuC4D4GqSbHuFobC25CmMacB2FeGyRsJaE0FWwEZwElHeQnCwDtGuFlC0EdBuXMiKoCqKgDiHaMgTzK0H5OwOj7cTlHoJpDoKjFuI5Ya8bNoXhBsGGqP-iDbEwFsD0JiBuKJ2iEIpI",
          n: 90,
          c: 187954,
          km: 26.8,
          min: 41,
        },
        {
          s: "e3waFqf0mYGzX6nDzBBIbfDdBnKbD5JcEvFaBhDFpPiClJcMtUoXxZmGxJaErLmHnJk7bTaPvO0KzHpM1SlE5KvBxMQrY2B1GcJ3IoHlPyBnF9fHgBxCsFpBB3EiBAiCbDrBrJsBpEfEtGiEnEG1DdDxBBjBmJ2CaEjByCtC2HlXyHnQiDzFyHfHiGbKmNbGeJxIq-nS0FnEwGliB-dMYvD0CvDwTnMyEpHuJfgBJxBjE5EnCrGAxEyB1DmD1C4CEuDgJqJyDa_qBkNqDiKgFyRoMgLgFcKiCgOJuLpCaSlGeTtKwQxMoaB5-aR1KqN3EcL3BoSU4LiCoUoGeSiJcT2NuOqO0Q2W4JqToJs9gJupBwEyLuHwMgLsMsLmImfB4PiQsKsI4H0HkJgLsTmFmPgD0ROkOnC47EyNkCqO2Ge86iSlD2S1N4bBlF0RhDeUE2WwCuReFyR4YsuBmHaWcEyU0D2mBsDkToG4O4H2JgLwHmWqKgHoFiFyFeF4H2DwJyFwdBaDeJwF2K2KsMg_cX4H0IkHgLqHmRqDuPgCgyBuDiUmEqLkGgLwI0KqGaGuJyGwNeGkMwCgMCuKfC2HbDe81PiQvGoYfEo_I2KfB2MtDwKhFwKrHoLxLkHtKsGbOaExL4ChN0BbQcBn9sDtMuEpGaGjEkGbCmHK4EyB2FcEuDqE4CuG6iMpEuOT4FiB0FyDoFaHmDaSiBiGsCyLmHuMaBaFqC0DsEmEkKyDeFyP0LmKgMwIaNiQg8mMiRkIiJqKeIiImEebBsMkN2GgNyKgZmZaN4J4N2GqLmDcyBkFw9lCaZrE0TvF84EyCoFeSwOuIcSsL2LwEkHoDiM8eU2D0JgEaFqPcMkVeVkGoNqWeXacBetBmK3FsJfCqLrHeNB0InCg94GcH-uN5NoGdNoNzGMpKsFn9aMfLyFfJwWfP_eByKdGaEqIkPtI0FiL4RjJ",
          n: 244,
          c: 242136,
          km: 67.1,
          min: 84,
        },
      ],
    },
    {
      legs: [
        {
          s: "y1ycFm4knYwBpCwEgJeEmBwEvGuCJa7nWqpDk4BgHQoBaD0G_cB5CJjKyCjCaFM0HwHaE4IeHyBqCnC2K3DaJrHwCtDfBfGoCnB2HYiBzIL5EcH0BcD4CTiB",
          n: 30,
          c: 140121,
          km: 5.7,
          min: 12,
        },
        {
          s: "qpadFuolnYUhBbD3CbHzBMaFhB0I1HXnCoBgBgGvCuD5IsH1K4DpCoCdHxB5D3IzHvH5ELxCkCKkKbBaDzG9nB5CfHP5eEjkCcErKZpLtBjDvFpDnC1CtCzMfFnBlD4BtLdFpEhHtLfHiDlOyPheBmHl7yI5ZiEtB0CdDiL3FyLbCuDrFmH1EgDxE4XbPuBlDuBHuCbG83GgFtGgPjHsHlCuRjJoHtUsEAmClBmFfGiD1GsFnDsEvGgQrJcFlQlBnHM3HdBxJwDjVwLvEkDrJcB1OkItZrBrKSlLdC1BjEVtB3BgBfKpCbIRzJdC5KvBbBtLF0Lj-IhIhC5MrBjZdDdIS3HvIhP3F1VnEn71CrHkDvEcCdSvClQKhEcFvK4SfWyCnMEnSuFnJWtFpFdMpInIyEfHU5CrGzB7bEtLzCdFW3SfMzIfDAuCwFyK",
          n: 115,
          c: 496836,
          km: 22.8,
          min: 44,
        },
        {
          s: "iu3cFaiqmYvFxKAtC0IgD4SgMeFVuL0C8cEsG0BTaDxEgHgJqJrCcEXaEuCM",
          n: 15,
          c: 867363,
          km: 1.8,
          min: 6,
        },
        {
          s: "uf5cFeormYtCLhDwVlNgcB3BoJsBmCdFyG3CmHJiEwCmQbCeSjDwE2CsHoEo74F2VwIiPR4HeDeIsBkZiCaNHiIzLk-eN8gCmKW0KqCcIfBgKuB4B4EaB2BaD94JsBsKpIw6dBePbDiIvLwEvDkVeByJL4HmBoHbFmQfQsJrEwGrFoDhD2GlFgGlCmBrEAnHuUtRkJrHmCfPkHfFuG74GtCcGtBItBmD3XcPfDyElH2EtDsFxLcChL4FzCeDhEuBxIa6zHu8nQwgBxCqOdBeQpIu_2DiCeJ1C4FHgGkFoBgOhEcDwC0CEmDqDcJoFaHvBqC",
          n: 82,
          c: 78076,
          km: 16.3,
          min: 29,
        },
      ],
    },
    {
      legs: [
        {
          s: "y1ycFm4knYwBpCnF5GpDbJDlDvCzCiEbDnBfOfGjFfEDbG0BAbEbFxIgFbU6vOyCpOoQvgB0Ht8yGfUtHlFlDfEhBnFmCxF9lEfIjDbC3DvC0BnCvErBbHrLhDcBzFeD3BgBbCbEfCC3BpCbE4BhGhIlB5R1SrLfG3LlK5HrBFpImEfIjB3IoCbK5BbIJlIwDjJDrDrH5L7tKtGxEtG1GrGnCnHpGmBdFpBzDYbCyHvKyBpELbQgEbWoEjLcGxF0BdDArDlE5KaBtGxBfJgCbHIvE4B5CcEfDYrFoIxM4CnIZ1M0BlS71DvDfH_pRpDrZUxUjDbMeIbOeGhbBoD3FqFzE3CjD5KzV3C3JiBnH-3DfRvTtChFzJhN9jEUdGfNiEhLjtBpEvGiEzDcIlBgF3C0IpNiCdH9lGjGrMnFuCOiB",
          n: 111,
          c: 88500,
          km: 18.7,
          min: 35,
        },
        {
          s: "igvcFmsnmYNhBoFtCkGsM_mGhCeHzIqNfF4CbImBhE0DqEwGiLktBhKgDjQIjP4BxQlC1IiB1LcFj-sVjHyDvKmDbXIdHkCxE2DhO0QfEcC1JaBbF2BfRcRvIsF5LqCv-xB5EsBtDuD5XsgCdGq6NuIcDyImIgLgIaFyK4CoGiDsFmEuEwFaDaGcCsLWeJX2InFgQnE4IbIoLlPcQdDyFV2RfIySaD4T2DsFfBaClCo7dM0OzDmGfCsBWaGkFmErFuJlCqG-aHI0RtHs71JnDjBwHnL4BvEoDpDoRlS2qBzOwYbGaHjUiKhUyEvIGvSlEfJpD3NzMvGxDt-hEtMnFrN3J1SvJhHhFpR1TdQ5LlDxEpF1L5DlEpEtBtL-3LhHfGnCbShBjHlDbEzFlBdG6lGwExPB5FpBfGnDlGfGrFtGzCpFN3E85FeDhHuInDmMnCikBrCoNtD0LzEuLpHwM1IqKlJeIjOmIlQeFbLgBbbBEtV0DfQuGb82P3K0D1QyBrS5DvMhGjOnLzIzKxHjOjEdNhCtNlB5pBxB3O3DzOhIhRdNlQh_dX3KtMnEbIjEhMdE57tCnK1HrOfFtFdHnFjWnKjLzHbI3JrGdPrDpTzDzmBbEvUnInYzX3rBhFfSpClQL3W0CjT4F3T2N3bBmDxSZzRvHhaBtBhMAzMmCn7LrNtCbQtEhO1EpKvHjMtIhKrHzGxTfMtZjK1KpFfLfJ1IjKvHtM1EbM3J3sBtIf6vF5LpIfOzHtKbLjMzUhRjYbNlPbFzQpDzQV5HaBzOoEvQmJdNwLbXmXfP0LpOiItPyGrN4DdNyB3MhBrNbFjUzNxMfGnKnCt8jBrH1B3IbEzKfHlM3K1Vf6dQrQtTrOhU3I3_hGvVtGfYdMrbBrUnLhIfIvJxEvKrG3ZjFzNbHjJ5HrExI7xIsCtiBeZ3MiFtOaBzcBhJtJZlLWzTaG39gStOyDjILzIrC1kB5WvJnDlXfFvNrFpPdK3wBjpBdO3IteBnRzIxFlJfIjKjMvO1YlFxGtIpH3QhLdHrHtGbNtEb-nGnRxFbJdJdL1SzQtM5HvQrHr8zIlV3ErWzDnMPjK0BbQmFrJ_3J1C5IpHlHlOvFrUfEr9bElNiDxIfMhHrDN3CdEF1CqC1GyExE0OlFiJbViExE_7sFaBqG3FkBBqC1DuF1XaCpCaB3DqE5BuB5EXgJ3CmFEkFaE0EeC8cGpBNrCnBN",
          n: 310,
          c: 758115,
          km: 83.9,
          min: 96,
        },
        {
          s: "aibaFipplYoBOOsCbGqBdC75DzEDjF4ClFoClQlBzC1IlHWfInEpH1B1FhBvLeFlPxVnM4CrFoEbDtBdHrC1BkDjGxD1EcBvB",
          n: 24,
          c: 405671,
          km: 2.9,
          min: 7,
        },
      ],
    },
    {
      legs: [
        {
          s: "aibaFipplYoBOOsCbGqBdC75DzEkFaNReEyBmFCeE3HgBOlH1IpCbC2FgCcBiBgD",
          n: 16,
          c: 290799,
          km: 1.3,
          min: 4,
        },
        {
          s: "ivaaFekqlYhBfDfCbBcCxFpBHUlFeF1SaCpCaB3DyElCcDzLlBzC1IlHWfInEpH1B1FhBvLeFlPxVnM4CrFoEbDfBtF5ClDeB5CbHXbBvFZBG3CrDdBmCvIaEfBcBgB",
          n: 32,
          c: 532431,
          km: 3.5,
          min: 9,
        },
        {
          s: "uaaaF2dllYrBxCDtCzBLmChLmFzEXbCkInExDbEvDlKuJlLhQlTzEbEnFjCfdBrIjFpCzGxGbE3ITtKkCxH0GlNgB3FfBfG3D1FfG3DrHzCfXpDlLfHifBzpBmCpImlBvCL3K",
          n: 32,
          c: 417689,
          km: 6.6,
          min: 12,
        },
      ],
    },
  ],
};
const C1 = "abcdefghijklmnopqrstuvwxyz012345",
  C2 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ6789_-";

/* returns [[lat, lon], ...], or null when the count or the check value does not match (the text was damaged) */ function decode(
  leg,
) {
  const vals = [];
  let v = 0,
    sh = 0;
  for (const ch of leg.s) {
    let k = C1.indexOf(ch);
    if (k >= 0) {
      v += k * 2 ** sh;
      sh += 5;
      continue;
    }
    k = C2.indexOf(ch);
    if (k < 0) return null;
    v += k * 2 ** sh;
    vals.push(v % 2 ? -(v + 1) / 2 : v / 2);
    v = 0;
    sh = 0;
  }
  if (sh || vals.length !== leg.n * 2) return null;
  const pts = [];
  let la = 0,
    lo = 0,
    sum = 0;
  for (let i = 0; i < vals.length; i += 2) {
    la += vals[i];
    lo += vals[i + 1];
    sum += la + lo;
    pts.push([la / 1e5, lo / 1e5]);
  }
  return sum % 1000003 === leg.c ? pts : null;
}
/* add points so that no step is longer than about 120 m, so the line follows the ground between bends */ function densify(
  pts,
) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1],
      b = pts[i],
      m = Math.hypot((b[0] - a[0]) * 110950, (b[1] - a[1]) * 99630),
      n = Math.ceil(m / 120);
    for (let k = 1; k <= n; k++)
      out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  return out;
}
function hm(min) {
  const h = Math.floor(min / 60),
    m = min % 60;
  return (h ? h + "時間" : "") + (h && !m ? "" : m + "分");
}
function roads(x) {
  const { THREE, groups, pos, rig, renderer } = x;
  const days = ROUTES.days.map((d) => d.legs.map((l) => ({ l, pts: decode(l) })));
  const note = document.querySelector(".m3note");
  if (days.length !== groups.length || days.some((d) => d.some((g) => !g.pts))) {
    if (note)
      note.insertAdjacentHTML(
        "beforeend",
        "<br>※道の形のデータが壊れているため、ルートは行き先を結ぶ線で表示しています",
      );
    return;
  }

  /* same three sizes as the pins (sizeLv in index.html): far, middle, near */ const RAD = [
      0.26, 0.13, 0.06,
    ],
    level = () => (rig.r < 25 ? 2 : rig.r < 60 ? 1 : 0);
  const legs = [];
  groups.forEach((gr, gi) => {
    gr.tubes.forEach((t) => {
      t.visible = false;
    });
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(gr.d.c) });
    days[gi].forEach(({ pts }) => {
      const dense = densify(pts),
        geos = [];
      const geo = (lv) =>
        geos[lv] ||
        (geos[lv] = new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(
            dense.map((p) => pos(p[0], p[1], RAD[lv] * 0.5 + 0.04)),
            false,
            "centripetal",
          ),
          Math.min(4000, dense.length * 2),
          RAD[lv],
          6,
          false,
        ));
      const mesh = new THREE.Mesh(geo(level()), mat);
      gr.g.add(mesh);
      legs.push({ mesh, geo });
    });
  });
  let cur = level();
  const render = renderer.render.bind(renderer);
  renderer.render = function (s, c) {
    const lv = level();
    if (lv !== cur) {
      cur = lv;
      legs.forEach((g) => {
        g.mesh.geometry = g.geo(lv);
      });
    }
    return render(s, c);
  };

  /* note text and the driving distance and time under the day buttons */ if (note)
    note.innerHTML =
      note.innerHTML.replace(
        "ルートは行き先を直線で結んだもので、実際の道ではありません。",
        "ルートはOpenStreetMapの道路データで計算した経路です。運転の距離と時間は、渋滞・休憩を含まない目安です。",
      ) +
      '<br>経路：<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>（OSRMで計算）';
  const tot = ROUTES.days.map((d) => d.legs.reduce((a, l) => [a[0] + l.km, a[1] + l.min], [0, 0]));
  const btns = document.getElementById("m3days");
  let p = document.getElementById("m3dist");
  if (!p) {
    p = document.createElement("p");
    p.id = "m3dist";
    p.style.cssText =
      "margin:4px 4px 0;font-size:13px;line-height:1.6;font-weight:600;color:var(--label)";
    btns.after(p);
  }
  const show = (i) => {
    const t = i < 0 ? tot.reduce((a, b) => [a[0] + b[0], a[1] + b[1]], [0, 0]) : tot[i];
    p.textContent =
      (i < 0 ? "4日間の運転の合計" : "Day " + (i + 1) + "の運転") +
      "：約" +
      Math.round(t[0]) +
      "km・約" +
      hm(t[1]);
  };
  show(x.act());
  btns.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) show(+b.dataset.d);
  });
}
export default function (x) {
  try {
    roads(x);
  } catch (e) {
    console.warn("m3x roads", e);
  }
}
