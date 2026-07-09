"use client";

import { useEffect, useMemo, useState } from "react";

type TaskStatus = "대기" | "작성중" | "제출완료" | "수정요청" | "승인완료";

type AssignedTask = {
  id: number;
  code: string;
  title: string;
  reportName: string;
  department: string;
  assignee: string;
  dueDate: string;
  status: TaskStatus;
  value: string;
  unit: string;
  description: string;
  sourceLink: string;
  fileName: string;
  revisionReason: string;
};

type AssigneeApiResponse = {
  assignee: string;
  department: string;
  tasks: AssignedTask[];
};

function StatusBadge({ status }: { status: TaskStatus }) {
  const className =
    status === "승인완료"
      ? "bg-green-100 text-green-700"
      : status === "제출완료"
      ? "bg-blue-100 text-blue-700"
      : status === "수정요청"
      ? "bg-red-100 text-red-700"
      : status === "작성중"
      ? "bg-yellow-100 text-yellow-700"
      : "bg-slate-100 text-slate-700";

  return (
    <span className={`rounded-full px-2 py-1 text-xs font-semibold ${className}`}>
      {status}
    </span>
  );
}

export default function AssigneePage() {
  const [tasks, setTasks] = useState<AssignedTask[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [notice, setNotice] = useState<string>("");
  const [assignee, setAssignee] = useState("");
  const [department, setDepartment] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const response = await fetch("http://localhost:4000/api/v1/assignee/tasks");

        if (!response.ok) {
          throw new Error("담당자 배정 항목 API 호출 실패");
        }

        const data: AssigneeApiResponse = await response.json();

        setAssignee(data.assignee);
        setDepartment(data.department);
        setTasks(data.tasks);

        if (data.tasks.length > 0) {
          setSelectedId(data.tasks[0].id);
        }

        setNotice("백엔드 API에서 내 배정 항목을 불러왔습니다.");
      } catch (error) {
        console.error(error);
        setNotice("백엔드 API 연결에 실패했습니다. 백엔드 서버가 켜져 있는지 확인하세요.");
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  const selectedTask =
    tasks.find((task) => task.id === selectedId) ?? null;

  const summary = useMemo(() => {
    return {
      total: tasks.length,
      waiting: tasks.filter((task) => task.status === "대기").length,
      writing: tasks.filter((task) => task.status === "작성중").length,
      submitted: tasks.filter((task) => task.status === "제출완료").length,
      revision: tasks.filter((task) => task.status === "수정요청").length,
      approved: tasks.filter((task) => task.status === "승인완료").length,
    };
  }, [tasks]);

  const updateSelectedTask = (patch: Partial<AssignedTask>) => {
    if (!selectedId) return;

    setTasks((prev) =>
      prev.map((task) =>
        task.id === selectedId
          ? {
              ...task,
              ...patch,
              status:
                task.status === "대기" &&
                (patch.value !== undefined ||
                  patch.unit !== undefined ||
                  patch.description !== undefined ||
                  patch.sourceLink !== undefined)
                  ? "작성중"
                  : patch.status ?? task.status,
            }
          : task
      )
    );
  };

  const saveDraft = () => {
    updateSelectedTask({
      status: "작성중",
    });

    setNotice("임시저장되었습니다. 현재는 화면 상태만 변경되며, 실제 DB 저장은 다음 단계에서 구현합니다.");
  };

  const submitForApproval = () => {
    if (!selectedTask) return;

    if (!selectedTask.value.trim()) {
      alert("제출 수치/내용을 입력하세요.");
      return;
    }

    if (!selectedTask.unit.trim()) {
      alert("단위를 입력하세요.");
      return;
    }

    if (!selectedTask.description.trim()) {
      alert("설명을 입력하세요.");
      return;
    }

    if (!selectedTask.sourceLink.trim()) {
      alert("근거 링크를 입력하세요.");
      return;
    }

    updateSelectedTask({
      status: "제출완료",
      revisionReason: "",
    });

    setNotice("승인 요청이 제출되었습니다. 현재는 화면 상태만 변경되며, 실제 저장 API는 다음 단계에서 구현합니다.");
  };

  const handleFakeFileUpload = () => {
    updateSelectedTask({
      fileName: "증빙자료_업로드.xlsx",
    });

    setNotice("첨부파일이 등록된 것으로 처리했습니다. 실제 파일 업로드는 백엔드 파일 API에서 구현합니다.");
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-100 p-6 text-slate-900">
        <div className="mx-auto max-w-[1500px] rounded-lg bg-white p-6">
          백엔드 API에서 배정 항목을 불러오는 중입니다...
        </div>
      </main>
    );
  }

  if (!selectedTask) {
    return (
      <main className="min-h-screen bg-slate-100 p-6 text-slate-900">
        <div className="mx-auto max-w-[1500px] rounded-lg bg-white p-6">
          배정된 항목이 없습니다.
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6 text-slate-900">
      <div className="mx-auto max-w-[1500px] space-y-4">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">공시 자료 입력</h1>
            <p className="mt-1 text-sm text-slate-500">
              {department} / {assignee} 담당자의 배정 항목입니다. 데이터 출처: Backend API
            </p>
          </div>

          <div className="flex gap-2">
            <a
              href="/"
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-50"
            >
              관리자 화면
            </a>
            <a
              href="/template"
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-50"
            >
              양식 제작 화면
            </a>
            <button className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-50">
              알림
            </button>
          </div>
        </header>

        {notice && (
          <section className="rounded-md border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700">
            {notice}
          </section>
        )}

        <section className="grid grid-cols-6 gap-4">
          <div className="rounded-lg border border-slate-300 bg-white p-4">
            <p className="text-sm text-slate-500">전체 배정</p>
            <p className="mt-2 text-3xl font-bold">{summary.total}</p>
          </div>
          <div className="rounded-lg border border-slate-300 bg-white p-4">
            <p className="text-sm text-slate-500">대기</p>
            <p className="mt-2 text-3xl font-bold text-slate-700">
              {summary.waiting}
            </p>
          </div>
          <div className="rounded-lg border border-slate-300 bg-white p-4">
            <p className="text-sm text-slate-500">작성중</p>
            <p className="mt-2 text-3xl font-bold text-yellow-600">
              {summary.writing}
            </p>
          </div>
          <div className="rounded-lg border border-slate-300 bg-white p-4">
            <p className="text-sm text-slate-500">제출완료</p>
            <p className="mt-2 text-3xl font-bold text-blue-700">
              {summary.submitted}
            </p>
          </div>
          <div className="rounded-lg border border-slate-300 bg-white p-4">
            <p className="text-sm text-slate-500">수정요청</p>
            <p className="mt-2 text-3xl font-bold text-red-600">
              {summary.revision}
            </p>
          </div>
          <div className="rounded-lg border border-slate-300 bg-white p-4">
            <p className="text-sm text-slate-500">승인완료</p>
            <p className="mt-2 text-3xl font-bold text-green-700">
              {summary.approved}
            </p>
          </div>
        </section>

        <section className="grid grid-cols-[1.2fr_1.8fr] gap-4">
          <div className="rounded-lg border border-slate-300 bg-white">
            <div className="border-b border-slate-200 px-4 py-3">
              <h2 className="font-bold text-blue-900">내 배정 항목</h2>
            </div>

            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-blue-900 text-white">
                  <th className="border border-blue-800 px-3 py-2">항목코드</th>
                  <th className="border border-blue-800 px-3 py-2">항목명</th>
                  <th className="border border-blue-800 px-3 py-2">기한</th>
                  <th className="border border-blue-800 px-3 py-2">상태</th>
                </tr>
              </thead>

              <tbody>
                {tasks.map((task) => (
                  <tr
                    key={task.id}
                    onClick={() => {
                      setSelectedId(task.id);
                      setNotice("");
                    }}
                    className={`cursor-pointer hover:bg-blue-50 ${
                      selectedId === task.id ? "bg-blue-50" : "bg-white"
                    }`}
                  >
                    <td className="border border-slate-200 px-3 py-2 text-center">
                      {task.code}
                    </td>
                    <td className="border border-slate-200 px-3 py-2">
                      {task.title}
                    </td>
                    <td className="border border-slate-200 px-3 py-2 text-center">
                      {task.dueDate}
                    </td>
                    <td className="border border-slate-200 px-3 py-2 text-center">
                      <StatusBadge status={task.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-lg border border-slate-300 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <div>
                <h2 className="font-bold text-blue-900">자료 입력</h2>
                <p className="mt-1 text-xs text-slate-500">
                  선택한 항목에 대한 제출자료를 작성합니다.
                </p>
              </div>

              <StatusBadge status={selectedTask.status} />
            </div>

            <div className="grid grid-cols-2 gap-4 p-4 text-sm">
              <div>
                <label className="text-xs font-semibold text-slate-500">
                  보고서명
                </label>
                <input
                  value={selectedTask.reportName}
                  readOnly
                  className="mt-1 w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-2"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500">
                  담당부서 / 담당자
                </label>
                <input
                  value={`${selectedTask.department} / ${selectedTask.assignee}`}
                  readOnly
                  className="mt-1 w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-2"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500">
                  항목코드
                </label>
                <input
                  value={selectedTask.code}
                  readOnly
                  className="mt-1 w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-2"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500">
                  항목명
                </label>
                <input
                  value={selectedTask.title}
                  readOnly
                  className="mt-1 w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-2"
                />
              </div>

              {selectedTask.revisionReason && (
                <div className="col-span-2 rounded-md border border-red-200 bg-red-50 p-3 text-red-700">
                  <p className="font-semibold">수정요청 사유</p>
                  <p className="mt-1">{selectedTask.revisionReason}</p>
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-slate-500">
                  수치/내용
                </label>
                <input
                  value={selectedTask.value}
                  onChange={(event) =>
                    updateSelectedTask({ value: event.target.value })
                  }
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                  placeholder="예: 120,000,000 또는 변경 없음"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500">
                  단위
                </label>
                <input
                  value={selectedTask.unit}
                  onChange={(event) =>
                    updateSelectedTask({ unit: event.target.value })
                  }
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                  placeholder="예: 원, 주, 건, %"
                />
              </div>

              <div className="col-span-2">
                <label className="text-xs font-semibold text-slate-500">
                  설명
                </label>
                <textarea
                  value={selectedTask.description}
                  onChange={(event) =>
                    updateSelectedTask({ description: event.target.value })
                  }
                  className="mt-1 h-28 w-full rounded-md border border-slate-300 px-3 py-2"
                  placeholder="제출자료에 대한 설명을 입력하세요."
                />
              </div>

              <div className="col-span-2">
                <label className="text-xs font-semibold text-slate-500">
                  근거 링크
                </label>
                <input
                  value={selectedTask.sourceLink}
                  onChange={(event) =>
                    updateSelectedTask({ sourceLink: event.target.value })
                  }
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                  placeholder="https://..."
                />
              </div>

              <div className="col-span-2 rounded-md border border-slate-300 bg-slate-50 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      첨부파일
                    </p>
                    <p className="mt-1">
                      {selectedTask.fileName || "첨부파일이 없습니다."}
                    </p>
                  </div>

                  <button
                    onClick={handleFakeFileUpload}
                    className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-50"
                  >
                    파일 선택
                  </button>
                </div>
              </div>

              <div className="col-span-2 flex justify-end gap-2 border-t border-slate-200 pt-4">
                <button
                  onClick={saveDraft}
                  className="rounded-md border border-slate-300 bg-white px-5 py-2 text-sm font-semibold hover:bg-slate-50"
                >
                  임시저장
                </button>

                <button
                  onClick={submitForApproval}
                  className="rounded-md bg-blue-700 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800"
                >
                  승인 요청
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-lg border border-slate-300 bg-white p-4 text-sm text-slate-600">
          <p className="font-semibold text-slate-900">현재 구현 범위</p>
          <p className="mt-1">
            이 화면은 백엔드 API에서 초기 데이터를 불러옵니다. 입력/임시저장/승인요청은 아직 화면 상태만 변경하며,
            다음 단계에서 저장 API를 구현합니다.
          </p>
        </section>
      </div>
    </main>
  );
}