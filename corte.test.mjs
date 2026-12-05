// Testes do plano de corte. Rodar: node --experimental-strip-types --test tests/corte.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { planoDeCorte } from "../lib/engenharia/calculo.ts";
const CH = { comprimento_mm: 2750, largura_mm: 1850 };

test("10 portas 517x316,7 com veio cabem em 1 chapa (25 por chapa com serra de 4 mm)", () => {
  const r = planoDeCorte([{ id: "porta", comprimento_mm: 517, largura_mm: 316.7, quantidade: 10, sentido_veio: "comprimento" }], CH, 4);
  assert.equal(r.chapas, 1);
  assert.equal(r.nao_cabe.length, 0);
});

test("3 peças 1600x332 sem veio: giradas cabem 8 por chapa, então 1 chapa", () => {
  const r = planoDeCorte([{ id: "tampo", comprimento_mm: 1600, largura_mm: 332, quantidade: 3, sentido_veio: "sem_veio" }], CH, 4);
  assert.equal(r.chapas, 1);
});

test("6 peças 1600x332 com veio no comprimento: não giram, cabem 5 por chapa, então 2 chapas", () => {
  const r = planoDeCorte([{ id: "tampo", comprimento_mm: 1600, largura_mm: 332, quantidade: 6, sentido_veio: "comprimento" }], CH, 4);
  assert.equal(r.chapas, 2);
});

test("2 peças 1375x1850 sem veio: a serra de 4 mm faz a diferença, então 2 chapas", () => {
  const r = planoDeCorte([{ id: "meia", comprimento_mm: 1375, largura_mm: 1850, quantidade: 2, sentido_veio: "sem_veio" }], CH, 4);
  assert.equal(r.chapas, 2);
  const sem = planoDeCorte([{ id: "meia", comprimento_mm: 1375, largura_mm: 1850, quantidade: 2, sentido_veio: "sem_veio" }], CH, 0);
  assert.equal(sem.chapas, 1);
});

test("peça maior que a chapa é apontada, não ignorada", () => {
  const r = planoDeCorte([{ id: "gigante", comprimento_mm: 3200, largura_mm: 332, quantidade: 1, sentido_veio: "comprimento" }], CH, 4);
  assert.deepEqual(r.nao_cabe, ["gigante"]);
});

test("nenhuma peça sobreposta e todas dentro da chapa", () => {
  const pecas = [{ id: "a", comprimento_mm: 700, largura_mm: 400, quantidade: 7, sentido_veio: "sem_veio" }, { id: "b", comprimento_mm: 300, largura_mm: 250, quantidade: 9, sentido_veio: "sem_veio" }];
  const r = planoDeCorte(pecas, CH, 4);
  for (const c of r.colocadas) {
    assert.ok(c.x >= 0 && c.y >= 0 && c.x + c.w <= CH.comprimento_mm + 0.001 && c.y + c.h <= CH.largura_mm + 0.001, `fora da chapa: ${c.id}`);
  }
  for (let i = 0; i < r.colocadas.length; i++) for (let j = i + 1; j < r.colocadas.length; j++) {
    const A = r.colocadas[i], B = r.colocadas[j];
    if (A.chapa !== B.chapa) continue;
    const sep = A.x + A.w + 4 <= B.x + 0.001 || B.x + B.w + 4 <= A.x + 0.001 || A.y + A.h + 4 <= B.y + 0.001 || B.y + B.h + 4 <= A.y + 0.001;
    assert.ok(sep, `sobreposição entre ${A.id} e ${B.id}`);
  }
});
