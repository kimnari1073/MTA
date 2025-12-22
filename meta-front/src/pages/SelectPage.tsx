import React, { useState, useEffect } from 'react';

interface CodeIdItem {
  CODE_ID: string;
  [key: string]: string;
}

interface CodeItemDetail {
  CODE: string;
  CODE_NAME: string;
}

interface CodeDetailList {
  CODE_ID: string;
  items: CodeItemDetail[];
}

interface EditingItem {
  CODE: string;
  CODE_NAME: string;
}

interface EditingState {
  CODE_ID: string;
  items: EditingItem[];
}

function SelectPage() {
  const [error, setError] = useState<string | null>(null);
  const [codeIdList, setCodeIdList] = useState<CodeIdItem[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [selectedCodeDetail, setSelectedCodeDetail] =
    useState<CodeDetailList | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [editingState, setEditingState] = useState<EditingState>({
    CODE_ID: '',
    items: [],
  });
  const [isEditing, setIsEditing] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const API_BASE_URL = 'http://localhost:8080';

  useEffect(() => {
    fetchCodeIdList();
  }, []);

  const fetchCodeIdList = async () => {
    setInitialLoading(true);
    setError(null);

    try {
      const url = `${API_BASE_URL}/select/CodeIdList`;
      const res = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();
      setCodeIdList(data);
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : 'CODE_ID 리스트를 불러오는데 실패했습니다.';
      setError(errorMessage);
    } finally {
      setInitialLoading(false);
    }
  };

  const handleCodeIdClick = async (codeId: string) => {
    setDetailLoading(true);
    setError(null);

    try {
      const url = `${API_BASE_URL}/select/${codeId}`;
      const res = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();

      let detailData: CodeDetailList;

      if (Array.isArray(data)) {
        if (data.length > 0) {
          const firstItem = data[0];
          detailData = {
            CODE_ID: firstItem.CODE_ID || codeId,
            items: data.map((item: any) => ({
              CODE: item.CODE,
              CODE_NAME: item.CODE_NAME,
            })),
          };
        } else {
          throw new Error('데이터가 비어있습니다.');
        }
      } else {
        detailData = {
          CODE_ID: data.CODE_ID || codeId,
          items: [
            {
              CODE: data.CODE,
              CODE_NAME: data.CODE_NAME,
            },
          ],
        };
      }

      setSelectedCodeDetail(detailData);
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : '상세 정보를 불러오는데 실패했습니다.';
      setError(errorMessage);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleEditClick = () => {
    if (selectedCodeDetail) {
      setEditingState({
        CODE_ID: selectedCodeDetail.CODE_ID,
        items: selectedCodeDetail.items.map((item) => ({
          CODE: item.CODE,
          CODE_NAME: item.CODE_NAME,
        })),
      });
      setIsEditing(true);
    }
  };

  const handleCodeIdChange = (value: string) => {
    setEditingState((prev) => ({
      ...prev,
      CODE_ID: value,
    }));
  };

  const handleEditingItemChange = (
    index: number,
    field: 'CODE_NAME',
    value: string
  ) => {
    const newItems = [...editingState.items];
    newItems[index] = {
      ...newItems[index],
      [field]: value,
    };
    setEditingState((prev) => ({
      ...prev,
      items: newItems,
    }));
  };

  const handleAddRow = () => {
    let newCodeNumber = 1;
    if (editingState.items.length > 0) {
      const lastCode = editingState.items[editingState.items.length - 1].CODE;
      const lastNumber = parseInt(lastCode, 10);
      if (!isNaN(lastNumber)) {
        newCodeNumber = lastNumber + 1;
      }
    }

    const newItem: EditingItem = {
      CODE: String(newCodeNumber).padStart(2, '0'),
      CODE_NAME: '',
    };

    setEditingState((prev) => ({
      ...prev,
      items: [...prev.items, newItem],
    }));
  };

  const handleDeleteRow = (index: number) => {
    const newItems = editingState.items.filter((_, i) => i !== index);
    setEditingState((prev) => ({
      ...prev,
      items: newItems,
    }));
  };

  const renumberCodes = (items: EditingItem[]): EditingItem[] => {
    return items.map((item, index) => ({
      ...item,
      CODE: String(index + 1).padStart(2, '0'),
    }));
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex !== null && draggedIndex !== index) {
      const newItems = [...editingState.items];
      const draggedItem = newItems[draggedIndex];
      newItems.splice(draggedIndex, 1);
      newItems.splice(index, 0, draggedItem);

      const renumberedItems = renumberCodes(newItems);

      setDraggedIndex(index);
      setEditingState((prev) => ({
        ...prev,
        items: renumberedItems,
      }));
    }
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const handleUpdate = async () => {
    if (!selectedCodeDetail) return;

    setUpdateLoading(true);
    setError(null);

    try {
      const url = `${API_BASE_URL}/update/${editingState.CODE_ID}`;
      const dataToSend = editingState.items.map((item) => ({
        CODE_ID: editingState.CODE_ID,
        CODE: item.CODE,
        CODE_NAME: item.CODE_NAME,
      }));

      const res = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dataToSend),
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      setSelectedCodeDetail({
        CODE_ID: editingState.CODE_ID,
        items: editingState.items.map((item) => ({
          CODE: item.CODE,
          CODE_NAME: item.CODE_NAME,
        })),
      });

      setIsEditing(false);
      setEditingState({
        CODE_ID: '',
        items: [],
      });
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : '업데이트 중 오류가 발생했습니다.';
      setError(errorMessage);
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditingState({
      CODE_ID: '',
      items: [],
    });
    setError(null);
  };

  const handleBackClick = () => {
    setSelectedCodeDetail(null);
    setError(null);
    setIsEditing(false);
    setEditingState({
      CODE_ID: '',
      items: [],
    });
  };

  return (
    <>
      {selectedCodeDetail ? (
        <div className='detail-section'>
          <div className='detail-header'>
            <button
              className='btn-back'
              onClick={handleBackClick}
              disabled={detailLoading || updateLoading}
            >
              ← 돌아가기
            </button>
            <h2>CODE 상세 정보</h2>
            {!isEditing && (
              <button
                className='btn btn-primary'
                onClick={handleEditClick}
                disabled={detailLoading}
              >
                수정
              </button>
            )}
          </div>

          {detailLoading && <p className='loading-text'>로딩 중...</p>}

          {!detailLoading && selectedCodeDetail && !isEditing && (
            <div className='detail-content'>
              <div className='detail-header-info'>
                <div className='detail-item code-id-header'>
                  <label>CODE_ID:</label>
                  <span>{selectedCodeDetail.CODE_ID}</span>
                </div>
              </div>

              <div className='detail-items-list'>
                <h4>코드 목록</h4>
                <div className='items-table'>
                  <div className='items-header'>
                    <div className='items-col-code'>CODE</div>
                    <div className='items-col-name'>CODE_NAME</div>
                  </div>
                  <div className='items-body'>
                    {selectedCodeDetail.items.map((item, index) => (
                      <div key={index} className='items-row'>
                        <div className='items-col-code'>{item.CODE}</div>
                        <div className='items-col-name'>{item.CODE_NAME}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {!detailLoading && selectedCodeDetail && isEditing && (
            <div className='editing-content'>
              <div className='detail-header-info'>
                <div className='detail-item code-id-header'>
                  <label>CODE_ID:</label>
                  <input
                    type='text'
                    value={editingState.CODE_ID}
                    onChange={(e) => handleCodeIdChange(e.target.value)}
                    placeholder='CODE_ID 입력'
                    className='code-input'
                  />
                </div>
              </div>

              <div className='detail-items-list'>
                <div className='add-row-button-wrapper'>
                  <h4>코드 목록</h4>
                  <button
                    className='btn-add-row'
                    onClick={handleAddRow}
                    disabled={updateLoading}
                  >
                    + 행 추가
                  </button>
                </div>
                <div className='items-table editing-table'>
                  <div className='items-header'>
                    <div className='items-col-drag'></div>
                    <div className='items-col-code'>CODE</div>
                    <div className='items-col-name'>CODE_NAME</div>
                    <div className='items-col-action'></div>
                  </div>
                  <div className='items-body'>
                    {editingState.items.map((item, index) => (
                      <div
                        key={index}
                        className={`items-row editing-row ${
                          draggedIndex === index ? 'dragging' : ''
                        }`}
                        draggable
                        onDragStart={() => handleDragStart(index)}
                        onDragOver={(e) => handleDragOver(e, index)}
                        onDragEnd={handleDragEnd}
                      >
                        <div className='items-col-drag'>⋮⋮</div>
                        <div className='items-col-code'>
                          <input
                            type='text'
                            value={item.CODE}
                            disabled
                            className='code-input readonly'
                          />
                        </div>
                        <div className='items-col-name'>
                          <input
                            type='text'
                            value={item.CODE_NAME}
                            onChange={(e) =>
                              handleEditingItemChange(
                                index,
                                'CODE_NAME',
                                e.target.value
                              )
                            }
                            placeholder='코드명 입력'
                            className='code-input'
                          />
                        </div>
                        <div className='items-col-action'>
                          <button
                            className='btn-delete-row'
                            onClick={() => handleDeleteRow(index)}
                            disabled={updateLoading}
                          >
                            삭제
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className='edit-actions'>
                <button
                  className='btn btn-success'
                  onClick={handleUpdate}
                  disabled={updateLoading}
                >
                  {updateLoading ? '저장 중...' : '저장'}
                </button>
                <button
                  className='btn btn-danger'
                  onClick={handleCancelEdit}
                  disabled={updateLoading}
                >
                  취소
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className='error-message'>
              <h3>오류 발생</h3>
              <p>{error}</p>
            </div>
          )}
        </div>
      ) : (
        <>
          <div className='form-section'>
            <h2>코드 조회</h2>
            <p className='section-description'>
              목록에서 CODE_ID를 클릭하면 상세 정보를 조회합니다.
            </p>
          </div>

          {initialLoading && <p className='loading-text'>로딩 중...</p>}

          {!initialLoading && codeIdList.length > 0 && (
            <div className='code-list-section'>
              <h3>CODE_ID 목록</h3>
              <div className='code-list'>
                {codeIdList.map((item, index) => {
                  const codeIdValue = Object.values(item)[0] as string;
                  const displayLabel =
                    item[Object.keys(item)[0]] || codeIdValue;

                  return (
                    <div
                      key={index}
                      className='code-list-item'
                      onClick={() => handleCodeIdClick(codeIdValue)}
                    >
                      <div className='code-list-item-content'>
                        <span className='code-id-label'>CODE_ID</span>
                        <span className='code-id-value'>{displayLabel}</span>
                      </div>
                      <span className='code-list-arrow'>→</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {!initialLoading && codeIdList.length === 0 && !error && (
            <div className='empty-message'>
              <p>조회할 CODE_ID가 없습니다.</p>
            </div>
          )}

          {error && (
            <div className='error-message'>
              <h3>오류 발생</h3>
              <p>{error}</p>
            </div>
          )}
        </>
      )}
    </>
  );
}

export default SelectPage;
