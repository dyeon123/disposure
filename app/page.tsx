"use client";

import { useMemo, useState } from "react";

type WriteStatus = "작성중" | "제출완료" | "미제출";
type ReviewStatus = "대기" | "검토중" | "검토완료" | "수정요청";

type ReportItem = {
  id: number;
  code: string;
  title: string;
  department: string;
  dueDate: string;
  writeStatus: WriteStatus;
  reviewStatus: ReviewStatus;
  comment: string;
  attachmentCount: number;
  lastUpdatedAt: string;
  submittedValue: string;
  unit: string;
  description: string;
  sourceLink: string;
  revisionReason: string;
};

const initialReportItems: ReportItem[] = [
  {
    id: 1,
    code: "RPT-01",
    title: "회사의 개요",
    department: "재정팀",
    dueDate: "2026-07-25",
    writeStatus: "작성중",
    reviewStatus: "대기",
    comment: "-",
    attachmentCount: 0,
    lastUpdatedAt: "2026-07-09 14:32",
    submittedValue: "120,000,000",
    unit: "원",
    description: "자본금 및 회사 기본 현황 기준 수치입니다.",
    sourceLink: "https://dart.fss.or.kr",
    revisionReason: "",
  },
  {
    id: 2,
    code: "RPT-02",
    title: "회사의 연혁",
    department: "브랜드커뮤니케이션팀",
    dueDate: "2026-07-25",
    writeStatus: "제출완료",
    reviewStatus: "검토완료",
    comment: "수정요청",
    attachmentCount: 2,
    lastUpdatedAt: "2026-07-09 10:15",
    submittedValue: "5",
    unit: "건",
    description: "주요 연혁 변경사항 5건 제출.",
    sourceLink: "https://example.com/history",
    revisionReason: "",
  },
  {
    id: 3,
    code: "RPT-03",
    title: "자본금 변동사항",
    department: "재정팀",
    dueDate: "2026-07-25",
    writeStatus: "미제출",
    reviewStatus: "대기",
    comment: "-",
    attachmentCount: 0,
    lastUpdatedAt: "-",
    submittedValue: "",
    unit: "원",
    description: "",
    sourceLink: "",
    revisionReason: "",
  },
  {
    id: 4,
    code: "RPT-04",
    title: "주식의 총수",
    department: "재정팀",
    dueDate: "2026-07-25",
    writeStatus: "제출완료",
    reviewStatus: "검토중",
    comment: "-",
    attachmentCount: 1,
    lastUpdatedAt: "2026-07-09 11:03",
    submittedValue: "10,000,000",
    unit: "주",
    description: "보통주 기준 주식의 총수입니다.",
    sourceLink: "https://example.com/shares",
    revisionReason: "",
  },
  {
    id: 5,
    code: "RPT-05",
    title: "정관에 관한 사항",
    department: "ESG운영팀",
    dueDate: "2026-07-25",
    writeStatus: "제출완료",
    reviewStatus: "검토중",
    comment: "-",
    attachmentCount: 1,
    lastUpdatedAt: "2026-07-09 13:45",
    submittedValue: "변경 없음",
    unit: "-",
    description: "정관 변경사항 없음.",
    sourceLink: "https://example.com/articles",
    revisionReason: "",
  },
];

function StatusDot({ status }: { status: WriteStatus }) {
  const color =
    status === "제출완료"
      ? "bg-green-500"
      : status === "작성중"
      ? "bg-blue-500"
      : "bg-orange-500";

  return <span className={`inline-block h-2 w-2 rounded-full ${color}`} />;
}

function ReviewStatusBadge({ status }: { status: ReviewStatus }) {
  const className =
    status === "검토완료"
      ? "bg-green-100 text-green-700"
      : status === "수정요청"
      ? "bg-red-100 text-red-700"
      : status === "검토중"
      ? "bg-blue-100 text-blue-700"
      : "bg-slate-100 text-slate-700";

  return (
    <span className={`rounded-full px-2 py-1 text-xs font-semibold ${className}`}>
      {status}
    </span>
  );
}

export default function Home() {
  const [reportItems, setReportItems] = useState<ReportItem[]>(initialReportItems);
  const [selectedId, setSelectedId] = useState<number>(1);

  const selectedItem =
    reportItems.find((item) => item.id === selectedId) ?? reportItems[0];

  const submittedCount = reportItems.filter(
    (item) => item.writeStatus === "제출완료"
  ).length;

  const progress = Math.round((submittedCount / reportItems.length) * 100);

  const validationSummary = useMemo(() => {
    return {
      numberError: reportItems.filter(
        (item) =>
          item.unit !== "-" &&
          item.submittedValue !== "" &&
          Number.isNaN(Number(item.submittedValue.replaceAll(",", "")))
      ).length,
      unitError: reportItems.filter(
        (item) => item.submittedValue !== "" && item.unit === ""
      ).length,
      missingValue: reportItems.filter((item) => item.submittedValue === "").length,
      previousData: 1,
    };
  }, [reportItems]);

  const updateSelectedItem = (patch: Partial<ReportItem>) => {
    setReportItems((prev) =>
      prev.map((item) =>
        item.id === selectedId
          ? {
              ...item,
              ...patch,
              lastUpdatedAt: new Date().toLocaleString("ko-KR"),
            }
          : item
      )
    );
  };

  const approveSelectedItem = () => {
    updateSelectedItem({
      writeStatus: "제출완료",
      reviewStatus: "검토완료",
      comment: "-",
      revisionReason: "",
    });

    alert("승인 처리되었습니다.");
  };

  const rejectSelectedItem = () => {
    if (!selectedItem.revisionReason.trim()) {
      alert("반려 사유를 먼저 입력하세요.");
      return;
    }

    updateSelectedItem({
      reviewStatus: "수정요청",
      comment: "수정요청",
    });

    alert("수정요청 처리되었습니다.");
  };

  const startReview = () => {
    updateSelectedItem({
      reviewStatus: "검토중",
    });
  };

  return (
    <main className="min-h-screen bg-slate-100 p-6 text-slate-900">
      <div className="mx-auto max-w-[1600px] space-y-4">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold">정기보고서 작성 관리</h1>
            <span className="text-slate-400">☆</span>
            <span className="text-slate-400">▣</span>
            <span className="text-slate-400">🔗</span>
          </div>

          <div className="flex gap-2">
            <button className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-50">
              메모
            </button>
            <button className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-50">
              Clear
            </button>
            <button className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-50">
              조회
            </button>
            <button className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-50">
              저장
            </button>
            <button className="rounded-md border border-green-300 bg-white px-4 py-2 text-sm text-green-700 hover:bg-green-50">
              엑셀
            </button>
            <button className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-50">
              도움말
            </button>
          </div>
        </header>

        <section className="rounded-lg border border-slate-300 bg-white p-4">
          <div className="grid grid-cols-3 gap-x-16 gap-y-3">
            <div className="grid grid-cols-[110px_1fr] items-center gap-3">
              <label className="font-semibold text-blue-900">보고서 구분</label>
              <select className="rounded-md border border-slate-300 px-3 py-2">
                <option>2026년 반기보고서</option>
                <option>2026년 사업보고서</option>
                <option>2026년 1분기보고서</option>
              </select>
            </div>

            <div className="grid grid-cols-[110px_1fr] items-center gap-3">
              <label className="font-semibold text-blue-900">대상년도/기간</label>
              <div className="grid grid-cols-2 gap-3">
                <select className="rounded-md border border-slate-300 px-3 py-2">
                  <option>2026년</option>
                  <option>2025년</option>
                </select>
                <select className="rounded-md border border-slate-300 px-3 py-2">
                  <option>반기 (01~06월)</option>
                  <option>1분기</option>
                  <option>3분기</option>
                  <option>사업연도</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-[90px_1fr] items-center gap-3">
              <label className="font-semibold text-blue-900">제출기한</label>
              <input
                type="date"
                defaultValue="2026-08-14"
                className="rounded-md border border-slate-300 px-3 py-2"
              />
            </div>

            <div className="grid grid-cols-[110px_1fr] items-center gap-3">
              <label className="font-semibold text-blue-900">주관부서</label>
              <select className="rounded-md border border-slate-300 px-3 py-2">
                <option>A0114AB 재정팀</option>
                <option>A0201IR IR팀</option>
                <option>A0301ESG ESG운영팀</option>
              </select>
            </div>

            <div className="grid grid-cols-[110px_1fr] items-center gap-3">
              <label className="font-semibold text-blue-900">담당자</label>
              <input
                defaultValue="김민수 (mskim0126)"
                className="rounded-md border border-slate-300 px-3 py-2"
              />
            </div>

            <div className="grid grid-cols-[90px_1fr] items-center gap-3">
              <label className="font-semibold text-blue-900">진행률</label>
              <div className="flex items-center gap-4">
                <span className="font-semibold text-blue-700">{progress}%</span>
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-blue-600"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-[110px_1fr] items-center gap-3">
              <label className="font-semibold text-blue-900">작성상태</label>
              <select className="rounded-md border border-slate-300 px-3 py-2">
                <option>전체</option>
                <option>작성중</option>
                <option>제출완료</option>
                <option>미제출</option>
              </select>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-[1.8fr_1fr] gap-4">
          <div className="rounded-lg border border-slate-300 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <h2 className="border-l-4 border-blue-700 pl-3 font-bold text-blue-900">
                보고서 항목 현황
              </h2>

              <div className="flex gap-2">
                <button className="rounded-md border border-slate-300 px-3 py-1 text-sm hover:bg-slate-50">
                  새로고침
                </button>
                <button className="rounded-md border border-slate-300 px-3 py-1 text-sm text-slate-400">
                  일괄제출
                </button>
              </div>
            </div>

            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-blue-900 text-white">
                  <th className="border border-blue-800 px-3 py-2">No.</th>
                  <th className="border border-blue-800 px-3 py-2">항목코드</th>
                  <th className="border border-blue-800 px-3 py-2">보고서항목</th>
                  <th className="border border-blue-800 px-3 py-2">담당부서</th>
                  <th className="border border-blue-800 px-3 py-2">작성상태</th>
                  <th className="border border-blue-800 px-3 py-2">검토상태</th>
                  <th className="border border-blue-800 px-3 py-2">비고</th>
                  <th className="border border-blue-800 px-3 py-2">첨부</th>
                </tr>
              </thead>

              <tbody>
                {reportItems.map((item, index) => (
                  <tr
                    key={item.id}
                    onClick={() => setSelectedId(item.id)}
                    className={`cursor-pointer hover:bg-blue-50 ${
                      selectedId === item.id ? "bg-blue-50" : "bg-white"
                    }`}
                  >
                    <td className="border border-slate-200 px-3 py-2 text-center">
                      {index + 1}
                    </td>
                    <td className="border border-slate-200 px-3 py-2 text-center">
                      {item.code}
                    </td>
                    <td className="border border-slate-200 px-3 py-2">
                      {item.title}
                    </td>
                    <td className="border border-slate-200 px-3 py-2 text-center">
                      {item.department}
                    </td>
                    <td className="border border-slate-200 px-3 py-2 text-center">
                      <span className="inline-flex items-center gap-2">
                        <StatusDot status={item.writeStatus} />
                        {item.writeStatus}
                      </span>
                    </td>
                    <td className="border border-slate-200 px-3 py-2 text-center">
                      <ReviewStatusBadge status={item.reviewStatus} />
                    </td>
                    <td className="border border-slate-200 px-3 py-2 text-center">
                      {item.comment}
                    </td>
                    <td className="border border-slate-200 px-3 py-2 text-center">
                      📎 {item.attachmentCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex items-center justify-between border-t border-slate-200 px-4 py-2 text-sm">
              <div className="flex items-center gap-4">
                <button>처음</button>
                <button>이전</button>
                <span className="rounded border border-slate-300 px-2 py-1">1</span>
                <button>다음</button>
                <button>마지막</button>
              </div>

              <span>1 - 5 / 5건</span>
            </div>
          </div>

          <aside className="rounded-lg border border-slate-300 bg-white">
            <div className="border-b border-slate-200 px-4 py-3">
              <h2 className="font-bold text-blue-900">제출자료 상세 검토</h2>
              <p className="mt-1 text-xs text-slate-500">
                행을 선택하면 해당 항목의 제출자료를 검토할 수 있습니다.
              </p>
            </div>

            <div className="space-y-4 p-4 text-sm">
              <div>
                <p className="text-xs font-semibold text-slate-500">항목</p>
                <p className="mt-1 font-bold">
                  {selectedItem.code} - {selectedItem.title}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs font-semibold text-slate-500">담당부서</p>
                  <p className="mt-1 rounded bg-slate-50 px-3 py-2">
                    {selectedItem.department}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-500">검토상태</p>
                  <div className="mt-2">
                    <ReviewStatusBadge status={selectedItem.reviewStatus} />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500">
                  제출 수치/내용
                </label>
                <input
                  value={selectedItem.submittedValue}
                  onChange={(event) =>
                    updateSelectedItem({ submittedValue: event.target.value })
                  }
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                  placeholder="제출값 없음"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500">단위</label>
                <input
                  value={selectedItem.unit}
                  onChange={(event) => updateSelectedItem({ unit: event.target.value })}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                  placeholder="원, 주, 건 등"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500">설명</label>
                <textarea
                  value={selectedItem.description}
                  onChange={(event) =>
                    updateSelectedItem({ description: event.target.value })
                  }
                  className="mt-1 h-24 w-full rounded-md border border-slate-300 px-3 py-2"
                  placeholder="제출자료 설명"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500">
                  근거 링크
                </label>
                <input
                  value={selectedItem.sourceLink}
                  onChange={(event) =>
                    updateSelectedItem({ sourceLink: event.target.value })
                  }
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                  placeholder="https://..."
                />
              </div>

              <div className="rounded-md bg-slate-50 p-3">
                <p className="text-xs font-semibold text-slate-500">첨부파일</p>
                <p className="mt-1">
                  📎 첨부파일 {selectedItem.attachmentCount}개
                </p>
                <button className="mt-2 rounded border border-slate-300 bg-white px-3 py-1 text-xs hover:bg-slate-50">
                  첨부파일 보기
                </button>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500">
                  반려/수정요청 사유
                </label>
                <textarea
                  value={selectedItem.revisionReason}
                  onChange={(event) =>
                    updateSelectedItem({ revisionReason: event.target.value })
                  }
                  className="mt-1 h-24 w-full rounded-md border border-slate-300 px-3 py-2"
                  placeholder="수정이 필요한 사유를 입력하세요."
                />
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2">
                <button
                  onClick={startReview}
                  className="rounded-md bg-blue-600 px-3 py-2 font-semibold text-white hover:bg-blue-700"
                >
                  검토시작
                </button>

                <button
                  onClick={approveSelectedItem}
                  className="rounded-md bg-green-600 px-3 py-2 font-semibold text-white hover:bg-green-700"
                >
                  승인
                </button>

                <button
                  onClick={rejectSelectedItem}
                  className="rounded-md bg-red-600 px-3 py-2 font-semibold text-white hover:bg-red-700"
                >
                  반려
                </button>
              </div>
            </div>
          </aside>
        </section>

        <section className="grid grid-cols-3 gap-4">
          <div className="rounded-lg border border-slate-300 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <h2 className="font-bold text-blue-900">자동 검증 결과</h2>
              <button className="rounded-md border border-slate-300 px-3 py-1 text-sm">
                검증 실행
              </button>
            </div>

            <table className="w-full text-sm">
              <thead>
                <tr className="bg-blue-900 text-white">
                  <th className="border border-blue-800 px-3 py-2">검증 항목</th>
                  <th className="border border-blue-800 px-3 py-2">오류 건수</th>
                  <th className="border border-blue-800 px-3 py-2">상세</th>
                </tr>
              </thead>

              <tbody>
                {[
                  ["숫자 오류", `${validationSummary.numberError}건`, "-"],
                  ["단위 오류", `${validationSummary.unitError}건`, "보기"],
                  ["미입력 항목", `${validationSummary.missingValue}건`, "보기"],
                  ["전기자료 잔존", `${validationSummary.previousData}건`, "보기"],
                ].map((row) => (
                  <tr key={row[0]}>
                    <td className="border border-slate-200 px-3 py-2 text-center">
                      {row[0]}
                    </td>
                    <td className="border border-slate-200 px-3 py-2 text-center">
                      {row[1]}
                    </td>
                    <td className="border border-slate-200 px-3 py-2 text-center text-blue-700">
                      {row[2]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="px-4 py-3 text-sm text-blue-700">
              ⓘ 최종 검증일시 : 2026-07-09 14:35
            </div>
          </div>

          <div className="rounded-lg border border-slate-300 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <h2 className="font-bold text-blue-900">수정요청현황</h2>
              <button className="rounded-md border border-slate-300 px-3 py-1 text-sm">
                새로고침
              </button>
            </div>

            <table className="w-full text-sm">
              <thead>
                <tr className="bg-blue-900 text-white">
                  <th className="border border-blue-800 px-3 py-2">구분</th>
                  <th className="border border-blue-800 px-3 py-2">건수</th>
                  <th className="border border-blue-800 px-3 py-2">세부내용</th>
                </tr>
              </thead>

              <tbody>
                {[
                  [
                    "수정요청",
                    `${reportItems.filter((item) => item.reviewStatus === "수정요청").length}건`,
                    "반려 사유 확인 필요",
                  ],
                  [
                    "검토중",
                    `${reportItems.filter((item) => item.reviewStatus === "검토중").length}건`,
                    "재정팀 검토 진행중",
                  ],
                  [
                    "검토완료",
                    `${reportItems.filter((item) => item.reviewStatus === "검토완료").length}건`,
                    "승인 완료",
                  ],
                  ["합계", `${reportItems.length}건`, "-"],
                ].map((row) => (
                  <tr key={row[0]}>
                    <td className="border border-slate-200 px-3 py-2 text-center">
                      {row[0]}
                    </td>
                    <td className="border border-slate-200 px-3 py-2 text-center">
                      {row[1]}
                    </td>
                    <td className="border border-slate-200 px-3 py-2 text-center">
                      {row[2]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-lg border border-slate-300 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <h2 className="font-bold text-blue-900">승인진행현황</h2>
              <button className="rounded-md border border-slate-300 px-3 py-1 text-sm">
                새로고침
              </button>
            </div>

            <table className="w-full text-sm">
              <thead>
                <tr className="bg-blue-900 text-white">
                  <th className="border border-blue-800 px-3 py-2">승인단계</th>
                  <th className="border border-blue-800 px-3 py-2">진행상태</th>
                  <th className="border border-blue-800 px-3 py-2">승인자</th>
                  <th className="border border-blue-800 px-3 py-2">승인일시</th>
                </tr>
              </thead>

              <tbody>
                {[
                  ["담당자 검토", "완료", "김민수", "2026-07-09 10:12"],
                  ["팀장 승인", "완료", "이정훈", "2026-07-09 10:45"],
                  ["임원 승인", "대기", "-", "-"],
                ].map((row) => (
                  <tr key={row[0]}>
                    <td className="border border-slate-200 px-3 py-2 text-center">
                      {row[0]}
                    </td>
                    <td className="border border-slate-200 px-3 py-2 text-center">
                      {row[1]}
                    </td>
                    <td className="border border-slate-200 px-3 py-2 text-center">
                      {row[2]}
                    </td>
                    <td className="border border-slate-200 px-3 py-2 text-center">
                      {row[3]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex justify-around px-6 py-4 text-center text-sm">
              <div>
                <div className="mx-auto mb-1 flex h-7 w-7 items-center justify-center rounded-full bg-green-600 text-white">
                  ✓
                </div>
                담당자 검토
              </div>
              <div>
                <div className="mx-auto mb-1 flex h-7 w-7 items-center justify-center rounded-full bg-green-600 text-white">
                  ✓
                </div>
                팀장 승인
              </div>
              <div>
                <div className="mx-auto mb-1 flex h-7 w-7 items-center justify-center rounded-full border-4 border-blue-600 bg-white" />
                임원 승인
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}