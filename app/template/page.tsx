"use client";

import { useEffect, useMemo, useState } from "react";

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
  attachmentCount: number;
  lastUpdatedAt: string;
};

type ApprovalStatus = {
  step: string;
  status: string;
  approver: string;
  approvedAt: string;
};

type DashboardApiResponse = {
  reportId: string;
  reportName: string;
  targetYear: number;
  period: string;
  ownerDepartment: string;
  manager: string;
  dueDate: string;
  progress: number;
  items: ReportItem[];
  validationSummary: {
    numberError: number;
    unitError: number;
    missingValue: number;
    previousData: number;
  };
  approvalStatus: ApprovalStatus[];
};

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
  const [dashboard, setDashboard] = useState<DashboardApiResponse | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await fetch(
          "http://localhost:4000/api/v1/dashboard/reports/1"
        );

        if (!response.ok) {
          throw new Error("관리자 대시보드 API 호출 실패");
        }

        const data: DashboardApiResponse = await response.json();

        setDashboard(data);

        if (data.items.length > 0) {
          setSelectedId(data.items[0].id);
        }

        setNotice("백엔드 API에서 관리자 대시보드 데이터를 불러왔습니다.");
      } catch (error) {
        console.error(error);
        setNotice("백엔드 API 연결에 실패했습니다. 백엔드 서버가 켜져 있는지 확인하세요.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const selectedItem =
    dashboard?.items.find((item) => item.id === selectedId) ?? null;

  const summary = useMemo(() => {
    if (!dashboard) {
      return {
        total: 0,
        submitted: 0,
        writing: 0,
        notSubmitted: 0,
        reviewDone: 0,
      };
    }

    return {
      total: dashboard.items.length,
      submitted: dashboard.items.filter((item) => item.writeStatus === "제출완료")
        .length,
      writing: dashboard.items.filter((item) => item.writeStatus === "작성중")
        .length,
      notSubmitted: dashboard.items.filter((item) => item.writeStatus === "미제출")
        .length,
      reviewDone: dashboard.items.filter(
        (item) => item.reviewStatus === "검토완료"
      ).length,
    };
  }, [dashboard]);

  const approveSelectedItem = () => {
    if (!dashboard || !selectedItem) return;

    setDashboard({
      ...dashboard,
      items: dashboard.items.map((item) =>
        item.id === selectedItem.id
          ? {
              ...item,
              writeStatus: "제출완료",
              reviewStatus: "검토완료",
              lastUpdatedAt: new Date().toLocaleString("ko-KR"),
            }
          : item
      ),
    });

    setNotice("선택 항목을 승인 처리했습니다. 현재는 화면 상태만 변경됩니다.");
  };

  const rejectSelectedItem = () => {
    if (!dashboard || !selectedItem) return;

    const reason = prompt("수정요청 사유를 입력하세요.");

    if (!reason) return;

    setDashboard({
      ...dashboard,
      items: dashboard.items.map((item) =>
        item.id === selectedItem.id
          ? {
              ...item,
              reviewStatus: "수정요청",
              lastUpdatedAt: new Date().toLocaleString("ko-KR"),
            }
          : item
      ),
    });

    setNotice(`수정요청 처리되었습니다. 사유: ${reason}`);
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-100 p-6 text-slate-900">
        <div className="mx-auto max-w-[1500px] rounded-lg bg-white p-6">
          백엔드 API에서 관리자 대시보드 데이터를 불러오는 중입니다...
        </div>
      </main>
    );
  }

  if (!dashboard) {
    return (
      <main className="min-h-screen bg-slate-100 p-6 text-slate-900">
        <div className="mx-auto max-w-[1500px] rounded-lg bg-white p-6">
          대시보드 데이터를 불러오지 못했습니다.
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6 text-slate-900">
      <div className="mx-auto max-w-[1600px] space-y-4">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">정기보고서 작성 관리</h1>
            <p className="mt-1 text-sm text-slate-500">
              관리자 대시보드입니다. 데이터 출처: Backend API
            </p>
          </div>

          <div className="flex gap-2">
            <a
              href="/template"
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-50"
            >
              양식 제작 화면
            </a>
            <a
              href="/assignee"
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-50"
            >
              담당자 화면
            </a>
            <button className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-50">
              조회
            </button>
            <button className="rounded-md border border-green-300 bg-white px-4 py-2 text-sm text-green-700 hover:bg-green-50">
              엑셀
            </button>
          </div>
        </header>

        {notice && (
          <section className="rounded-md border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700">
            {notice}
          </section>
        )}

        <section className="rounded-lg border border-slate-300 bg-white p-4">
          <div className="grid grid-cols-3 gap-x-16 gap-y-3">
            <div className="grid grid-cols-[110px_1fr] items-center gap-3">
              <label className="font-semibold text-blue-900">보고서 구분</label>
              <input
                value={dashboard.reportName}
                readOnly
                className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2"
              />
            </div>

            <div className="grid grid-cols-[110px_1fr] items-center gap-3">
              <label className="font-semibold text-blue-900">대상년도/기간</label>
              <input
                value={`${dashboard.targetYear}년 / ${dashboard.period}`}
                readOnly
                className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2"
              />
            </div>

            <div className="grid grid-cols-[90px_1fr] items-center gap-3">
              <label className="font-semibold text-blue-900">제출기한</label>
              <input
                value={dashboard.dueDate}
                readOnly
                className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2"
              />
            </div>

            <div className="grid grid-cols-[110px_1fr] items-center gap-3">
              <label className="font-semibold text-blue-900">주관부서</label>
              <input
                value={dashboard.ownerDepartment}
                readOnly
                className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2"
              />
            </div>

            <div className="grid grid-cols-[110px_1fr] items-center gap-3">
              <label className="font-semibold text-blue-900">담당자</label>
              <input
                value={dashboard.manager}
                readOnly
                className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2"
              />
            </div>

            <div className="grid grid-cols-[90px_1fr] items-center gap-3">
              <label className="font-semibold text-blue-900">진행률</label>
              <div className="flex items-center gap-4">
                <span className="font-semibold text-blue-700">
                  {dashboard.progress}%
                </span>
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-blue-600"
                    style={{ width: `${dashboard.progress}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-5 gap-4">
          <div className="rounded-lg border border-slate-300 bg-white p-4">
            <p className="text-sm text-slate-500">전체 항목</p>
            <p className="mt-2 text-3xl font-bold">{summary.total}</p>
          </div>
          <div className="rounded-lg border border-slate-300 bg-white p-4">
            <p className="text-sm text-slate-500">제출완료</p>
            <p className="mt-2 text-3xl font-bold text-blue-700">
              {summary.submitted}
            </p>
          </div>
          <div className="rounded-lg border border-slate-300 bg-white p-4">
            <p className="text-sm text-slate-500">작성중</p>
            <p className="mt-2 text-3xl font-bold text-yellow-600">
              {summary.writing}
            </p>
          </div>
          <div className="rounded-lg border border-slate-300 bg-white p-4">
            <p className="text-sm text-slate-500">미제출</p>
            <p className="mt-2 text-3xl font-bold text-red-600">
              {summary.notSubmitted}
            </p>
          </div>
          <div className="rounded-lg border border-slate-300 bg-white p-4">
            <p className="text-sm text-slate-500">검토완료</p>
            <p className="mt-2 text-3xl font-bold text-green-700">
              {summary.reviewDone}
            </p>
          </div>
        </section>

        <section className="grid grid-cols-[1.7fr_1fr] gap-4">
          <div className="rounded-lg border border-slate-300 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <h2 className="border-l-4 border-blue-700 pl-3 font-bold text-blue-900">
                보고서 항목 현황
              </h2>

              <span className="text-sm text-slate-500">
                1 - {dashboard.items.length} / {dashboard.items.length}건
              </span>
            </div>

            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-blue-900 text-white">
                  <th className="border border-blue-800 px-3 py-2">No.</th>
                  <th className="border border-blue-800 px-3 py-2">항목코드</th>
                  <th className="border border-blue-800 px-3 py-2">보고서항목</th>
                  <th className="border border-blue-800 px-3 py-2">담당부서</th>
                  <th className="border border-blue-800 px-3 py-2">제출기한</th>
                  <th className="border border-blue-800 px-3 py-2">작성상태</th>
                  <th className="border border-blue-800 px-3 py-2">검토상태</th>
                  <th className="border border-blue-800 px-3 py-2">첨부</th>
                </tr>
              </thead>

              <tbody>
                {dashboard.items.map((item, index) => (
                  <tr
                    key={item.id}
                    onClick={() => {
                      setSelectedId(item.id);
                      setNotice("");
                    }}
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
                      {item.dueDate}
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
                      📎 {item.attachmentCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <aside className="rounded-lg border border-slate-300 bg-white">
            <div className="border-b border-slate-200 px-4 py-3">
              <h2 className="font-bold text-blue-900">제출자료 상세 검토</h2>
              <p className="mt-1 text-xs text-slate-500">
                선택한 항목을 승인 또는 수정요청 처리합니다.
              </p>
            </div>

            {selectedItem ? (
              <div className="space-y-4 p-4 text-sm">
                <div>
                  <p className="text-xs font-semibold text-slate-500">항목</p>
                  <p className="mt-1 font-bold">
                    {selectedItem.code} - {selectedItem.title}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      담당부서
                    </p>
                    <p className="mt-1 rounded bg-slate-50 px-3 py-2">
                      {selectedItem.department}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      검토상태
                    </p>
                    <div className="mt-2">
                      <ReviewStatusBadge status={selectedItem.reviewStatus} />
                    </div>
                  </div>
                </div>

                <div className="rounded-md bg-slate-50 p-3">
                  <p className="text-xs font-semibold text-slate-500">
                    제출 상태
                  </p>
                  <p className="mt-1">{selectedItem.writeStatus}</p>
                </div>

                <div className="rounded-md bg-slate-50 p-3">
                  <p className="text-xs font-semibold text-slate-500">
                    첨부파일
                  </p>
                  <p className="mt-1">📎 첨부파일 {selectedItem.attachmentCount}개</p>
                </div>

                <div className="rounded-md bg-slate-50 p-3">
                  <p className="text-xs font-semibold text-slate-500">
                    최종수정일
                  </p>
                  <p className="mt-1">{selectedItem.lastUpdatedAt}</p>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2">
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
                    수정요청
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-4 text-sm text-slate-500">
                선택된 항목이 없습니다.
              </div>
            )}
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
                  ["숫자 오류", `${dashboard.validationSummary.numberError}건`, "-"],
                  ["단위 오류", `${dashboard.validationSummary.unitError}건`, "보기"],
                  [
                    "미입력 항목",
                    `${dashboard.validationSummary.missingValue}건`,
                    "보기",
                  ],
                  [
                    "전기자료 잔존",
                    `${dashboard.validationSummary.previousData}건`,
                    "보기",
                  ],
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
          </div>

          <div className="rounded-lg border border-slate-300 bg-white">
            <div className="border-b border-slate-200 px-4 py-3">
              <h2 className="font-bold text-blue-900">수정요청현황</h2>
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
                    `${
                      dashboard.items.filter(
                        (item) => item.reviewStatus === "수정요청"
                      ).length
                    }건`,
                    "반려 사유 확인 필요",
                  ],
                  [
                    "검토중",
                    `${
                      dashboard.items.filter(
                        (item) => item.reviewStatus === "검토중"
                      ).length
                    }건`,
                    "재정팀 검토 진행중",
                  ],
                  [
                    "검토완료",
                    `${
                      dashboard.items.filter(
                        (item) => item.reviewStatus === "검토완료"
                      ).length
                    }건`,
                    "승인 완료",
                  ],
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
            <div className="border-b border-slate-200 px-4 py-3">
              <h2 className="font-bold text-blue-900">승인진행현황</h2>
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
                {dashboard.approvalStatus.map((row) => (
                  <tr key={row.step}>
                    <td className="border border-slate-200 px-3 py-2 text-center">
                      {row.step}
                    </td>
                    <td className="border border-slate-200 px-3 py-2 text-center">
                      {row.status}
                    </td>
                    <td className="border border-slate-200 px-3 py-2 text-center">
                      {row.approver}
                    </td>
                    <td className="border border-slate-200 px-3 py-2 text-center">
                      {row.approvedAt}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-lg border border-slate-300 bg-white p-4 text-sm text-slate-600">
          <p className="font-semibold text-slate-900">현재 구현 범위</p>
          <p className="mt-1">
            이 화면은 백엔드 API에서 초기 데이터를 불러옵니다. 승인/수정요청은 아직 화면 상태만 변경하며,
            다음 단계에서 PATCH/POST 저장 API를 구현합니다.
          </p>
        </section>
      </div>
    </main>
  );
}