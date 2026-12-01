import React from "react";
import { AbsoluteFill, Composition, Easing, interpolate, registerRoot, useCurrentFrame } from "remotion";
import episode from "./episode.json";

const FPS = 24;
const NAVY = "#003366";
const BLUE = "#0079C2";
const ORANGE = "#FF9900";
const GREEN = "#99CC00";
const ICE = "#A0E1FF";
const PAPER = "#FFFFFF";
const selectionTint = "#E8F7FD";
const lineTint = "#C4D7E5";

const phases = [
  {from: 0, to: 10, title: "Только готовые заказы?", description: "В таблице есть три заказа с двумя разными статусами.", action: "Оставить строки со статусом «готово»"},
  {from: 10, to: 20, title: "Самая низкая сумма — первой?", description: "Для другого вопроса нужны все три строки.", action: "Выстроить суммы от меньшей к большей"},
  {from: 20, to: 32, title: "Выбираем условие", description: "Откройте фильтр в столбце «Статус» и выберите значение «готово».", action: "Статус = готово"},
  {from: 32, to: 44, title: "Видны две строки", description: "Чай и какао подходят условию. Кофе скрыт, его данные остаются в таблице.", action: "2 из 3 строк показаны"},
  {from: 44, to: 55, title: "Снимаем фильтр", description: "Кофе возвращается на прежнее место.", action: "Фильтр определяет, какие строки видны"},
  {from: 55, to: 68, title: "Выбираем порядок", description: "Откройте сортировку в столбце «Сумма» и выберите возрастание.", action: "Сумма от меньшей к большей"},
  {from: 68, to: 80, title: "Строки переместились", description: "Кофе стал первым, за ним идут чай и какао. Название, сумма и статус остаются вместе.", action: "90 → 120 → 160"},
  {from: 80, to: 90, title: "Записи сохранились", description: "Видны три заказа. Мы изменили порядок показа.", action: "Сортировка определяет порядок строк"},
  {from: 90, to: 104, title: "Выберите команду", description: "Какая команда расположит суммы от меньшей к большей?", action: ""},
  {from: 104, to: 113, title: "Сортировка по возрастанию", description: "Суммы идут от 90 до 160. Все три заказа на месте.", action: "Сортировка меняет порядок строк"},
  {from: 113, to: 120, title: "Фильтр или сортировка?", description: "Фильтр выбирает строки. Сортировка меняет их порядок.", action: "Сначала сформулируйте, что хотите увидеть"}
];

function tween(time: number, start: number, duration: number) {
  return interpolate(time, [start, start + duration], [0, 1], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

function statusStyle(status: string) {
  return status === "готово" ? {background: GREEN, color: NAVY} : {background: "#F5EADE", color: NAVY};
}

function OrderTable({time, accent}: {time: number, accent: string}) {
  const hidden = tween(time, 31.7, 0.8) * (1 - tween(time, 43.5, 0.8));
  const sorted = tween(time, 67.7, 1) * (1 - tween(time, 89.2, 0.7)) + tween(time, 103.7, 0.8);
  const selection = time >= 20 && time < 32 ? "status" : time >= 55 && time < 68 ? "amount" : "";
  const filterActive = time >= 31.7 && time < 43.9;
  const sortActive = time >= 67.7 && time < 89.5 || time >= 103.7;
  const tableRows = episode.rows;
  const gridTemplateColumns = "2fr 0.8fr 1.65fr";
  const hairline = `1px solid ${lineTint}`;

  return (
    <figure style={{margin: 0, position: "relative", paddingTop: 16}}>
      <figcaption style={{display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 14, color: NAVY}}>
        <strong style={{fontSize: 24}}>Учебная таблица</strong>
        <span style={{fontSize: 19}}>{filterActive ? "2 из 3 строк" : "3 из 3 строк"}</span>
      </figcaption>
      <div style={{border: hairline, borderRadius: 4, paddingBottom: 2, background: PAPER}}>
        <div style={{display: "grid", gridTemplateColumns, backgroundColor: NAVY, color: PAPER, fontSize: 23, fontWeight: 700}}>
          <div style={{padding: "12px 19px"}}>Заказ</div>
          <div style={{padding: "12px 13px", background: selection === "amount" ? BLUE : NAVY}}>
            Сумма {sortActive || selection === "amount" ? "↑" : ""}
          </div>
          <div style={{padding: "12px 17px", background: selection === "status" ? BLUE : NAVY}}>
            Статус {filterActive || selection === "status" ? "⌄" : ""}
          </div>
        </div>
        <div style={{position: "relative", height: 190 - hidden * 61}}>
          {tableRows.map((row, i) => {
            const sortDelta = i === 0 ? 1 : i === 1 ? -1 : 0;
            const filterDelta = i === 2 ? -hidden : 0;
            const y = 62 * (i + sortDelta * sorted + filterDelta);
            return (
              <div key={row.name} style={{
                display: "grid", gridTemplateColumns, alignItems: "center",
                position: "absolute", left: 0, right: 0, top: y, height: 62,
                boxSizing: "border-box", borderBottom: hairline,
                color: NAVY, background: sortActive && i === 1 ? selectionTint : PAPER,
                opacity: i === 1 ? 1 - hidden : 1,
                zIndex: i === 1 ? 2 : 1,
              }}>
                <strong style={{fontSize: 26, paddingLeft: 19}}>{row.name}</strong>
                <span style={{fontSize: 26, paddingLeft: 13, fontVariantNumeric: "tabular-nums"}}>{row.amount}</span>
                <div style={{paddingLeft: 17}}>
                  <span style={{display: "inline-block", fontSize: 20, fontWeight: 700, padding: "4px 11px", ...statusStyle(row.status)}}>{row.status}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {selection && (
        <div style={{marginTop: 16, color: NAVY, fontSize: 22, fontWeight: 700, borderLeft: `6px solid ${accent}`, background: selectionTint, padding: "10px 14px"}}>
          {selection === "status" ? "✓ готово" : "↑ От меньшего к большему"}
        </div>
      )}
    </figure>
  );
}

function FilterLesson() {
  const frame = useCurrentFrame();
  const time = frame / FPS;
  const section = episode.chapters.findLastIndex((chapter) => chapter.start <= time);
  const phase = phases.find((item) => item.from <= time && time < item.to)!;
  const accent = [BLUE, GREEN, BLUE, ORANGE][section];
  const transition = tween(time, phase.from, 0.38);
  const quiz = time >= 90 && time < 104;
  const nearEnd = time >= 113;

  return (
    <AbsoluteFill style={{
      background: PAPER, color: NAVY, fontFamily: '"Arial Narrow"',
      padding: "45px 63px 36px", boxSizing: "border-box",
    }}>
      <div style={{display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 26, borderBottom: `1px solid ${lineTint}`}}>
        <div style={{fontSize: 23, fontWeight: 700}}>Фильтр или сортировка?</div>
        <div style={{fontSize: 19}}>Микроурок по Excel</div>
      </div>
      <div style={{display: "grid", gap: 16, gridTemplateColumns: "repeat(4, 1fr)", marginTop: 21, alignItems: "start"}}>
        {episode.chapters.map((chapter, i) => (
          <div key={chapter.title} style={{
            borderTop: `5px solid ${i === section ? accent : i < section ? NAVY : lineTint}`,
            paddingTop: 8, fontWeight: i === section ? 700 : 400, fontSize: 18
          }}>
            0{i + 1}  {chapter.title}
          </div>
        ))}
      </div>
      <div style={{display: "grid", gridTemplateColumns: "1.06fr 1fr", gap: 70, marginTop: 53, alignItems: "start"}}>
        <section style={{transform: `translateY(${12 * (1 - transition)}px)`, opacity: 0.86 + 0.14 * transition}}>
          <h1 style={{fontSize: 59, lineHeight: 0.99, letterSpacing: -1.6, margin: "8px 0 23px", fontWeight: 700}}>
            {phase.title}
          </h1>
          <p style={{fontSize: 27, lineHeight: 1.18, margin: "0 0 25px", maxWidth: 450}}>{phase.description}</p>
          {phase.action ? (
            <p style={{borderLeft: `7px solid ${accent}`, background: nearEnd ? ICE : selectionTint, padding: "10px 17px", margin: 0, fontSize: 23, fontWeight: 700, maxWidth: 400}}>
              {phase.action}
            </p>
          ) : quiz && (
            <div style={{display: "flex", gap: 16}}>
              {["Фильтр", "Сортировка"].map((choice) => (
                <span key={choice} style={{fontWeight: 700, fontSize: 22, border: `2px solid ${BLUE}`, padding: "9px 14px"}}>{choice}</span>
              ))}
            </div>
          )}
        </section>
        <OrderTable time={time} accent={accent} />
      </div>
      <footer style={{marginTop: "auto", paddingTop: 17}}>
        <div style={{height: 5, background: selectionTint, marginBottom: 12}}>
          <div style={{height: "100%", width: `${100 * time / episode.duration}%`, background: BLUE}} />
        </div>
        <div style={{display: "flex", justifyContent: "space-between", alignItems: "baseline", fontSize: 17}}>
          <span>Александр Травин</span>
          <span>{`${Math.floor(time / 60)}:${Math.floor(time % 60).toString().padStart(2, "0")} / 2:00`}</span>
        </div>
      </footer>
    </AbsoluteFill>
  );
}

registerRoot(() => (
  <Composition
    id="FilterLesson"
    component={FilterLesson}
    width={1280}
    height={720}
    fps={FPS}
    durationInFrames={episode.duration * FPS}
  />
));
