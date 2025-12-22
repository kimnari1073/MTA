import React, { useState } from 'react';

interface ApiResponse {
  success: boolean;
  message: string;
  data?: any;
}

interface CodeItemData {
  CODE: string;
  CODE_NAME: string;
}

interface FormState {
  CODE_ID: string;
  codeItems: CodeItemData[];
}

function InsertPage() {
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<ApiResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<FormState>({
    CODE_ID: '',
    codeItems: [{ CODE: '', CODE_NAME: '' }],
  });

  const API_BASE_URL = 'http://localhost:8080';

  const handleCodeIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      CODE_ID: e.target.value,
    }));
  };

  const handleCodeItemChange = (
    index: number,
    field: keyof CodeItemData,
    value: string
  ) => {
    setFormData((prev) => {
      const newCodeItems = [...prev.codeItems];
      newCodeItems[index] = {
        ...newCodeItems[index],
        [field]: value,
      };
      return {
        ...prev,
        codeItems: newCodeItems,
      };
    });
  };

  const addCodeItem = () => {
    setFormData((prev) => ({
      ...prev,
      codeItems: [...prev.codeItems, { CODE: '', CODE_NAME: '' }],
    }));
  };

  const removeCodeItem = (index: number) => {
    if (formData.codeItems.length === 1) {
      setError('최소 1개 이상의 코드가 필요합니다.');
      return;
    }
    setFormData((prev) => ({
      ...prev,
      codeItems: prev.codeItems.filter((_, i) => i !== index),
    }));
  };

  const handleApiCall = async (endpoint: string, method: string = 'POST') => {
    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const options: RequestInit = {
        method: method,
        headers: {
          'Content-Type': 'application/json',
        },
      };

      if (method === 'POST' && endpoint === '/insert') {
        if (!formData.CODE_ID) {
          setError('CODE_ID를 입력해주세요.');
          setLoading(false);
          return;
        }

        const dataToSend = formData.codeItems.map((item) => ({
          CODE_ID: formData.CODE_ID,
          CODE: item.CODE,
          CODE_NAME: item.CODE_NAME,
        }));

        const isValid = dataToSend.every((item) => item.CODE && item.CODE_NAME);
        if (!isValid) {
          setError('모든 CODE와 CODE_NAME을 입력해주세요.');
          setLoading(false);
          return;
        }

        options.body = JSON.stringify(dataToSend);
      }

      const url = `${API_BASE_URL}${endpoint}`;
      const res = await fetch(url, options);

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();
      setResponse({
        success: true,
        message: `${endpoint} 요청 성공`,
        data: data,
      });

      if (endpoint === '/insert') {
        setFormData({
          CODE_ID: '',
          codeItems: [{ CODE: '', CODE_NAME: '' }],
        });
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.';
      setError(errorMessage);
      setResponse({
        success: false,
        message: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className='form-section'>
        <h2>데이터 입력 (INSERT)</h2>
        <div className='form-group'>
          <label htmlFor='CODE_ID'>CODE_ID:</label>
          <input
            type='text'
            id='CODE_ID'
            value={formData.CODE_ID}
            onChange={handleCodeIdChange}
            placeholder='코드 ID를 입력하세요'
            disabled={loading}
          />
        </div>

        <div className='code-items-section'>
          <div className='section-header'>
            <h3>코드 항목</h3>
            <button
              className='btn-add'
              onClick={addCodeItem}
              disabled={loading}
              title='새 코드 항목 추가'
            >
              + 추가
            </button>
          </div>

          {formData.codeItems.map((item, index) => (
            <div key={index} className='code-item'>
              <div className='code-item-header'>
                <span className='item-number'>항목 {index + 1}</span>
                {formData.codeItems.length > 1 && (
                  <button
                    className='btn-remove'
                    onClick={() => removeCodeItem(index)}
                    disabled={loading}
                    title='이 항목 삭제'
                  >
                    ✕ 삭제
                  </button>
                )}
              </div>
              <div className='code-item-row'>
                <div className='form-group'>
                  <label htmlFor={`CODE-${index}`}>CODE:</label>
                  <input
                    type='text'
                    id={`CODE-${index}`}
                    value={item.CODE}
                    onChange={(e) =>
                      handleCodeItemChange(index, 'CODE', e.target.value)
                    }
                    placeholder='코드를 입력하세요'
                    disabled={loading}
                  />
                </div>
                <div className='form-group'>
                  <label htmlFor={`CODE_NAME-${index}`}>CODE_NAME:</label>
                  <input
                    type='text'
                    id={`CODE_NAME-${index}`}
                    value={item.CODE_NAME}
                    onChange={(e) =>
                      handleCodeItemChange(index, 'CODE_NAME', e.target.value)
                    }
                    placeholder='코드명을 입력하세요'
                    disabled={loading}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className='buttons-section'>
        <button
          className='btn btn-primary'
          onClick={() => handleApiCall('/insert', 'POST')}
          disabled={loading}
        >
          {loading ? '로딩 중...' : '데이터 추가 (INSERT)'}
        </button>

        <button
          className='btn btn-success'
          onClick={() => handleApiCall('/update', 'PUT')}
          disabled={loading}
        >
          {loading ? '로딩 중...' : '데이터 수정 (UPDATE)'}
        </button>

        <button
          className='btn btn-danger'
          onClick={() => handleApiCall('/delete', 'DELETE')}
          disabled={loading}
        >
          {loading ? '로딩 중...' : '데이터 삭제 (DELETE)'}
        </button>
      </div>

      {response && (
        <div className={`response ${response.success ? 'success' : 'error'}`}>
          <h3>{response.success ? '✓ 성공' : '✗ 실패'}</h3>
          <p>{response.message}</p>
          {response.data && <pre>{JSON.stringify(response.data, null, 2)}</pre>}
        </div>
      )}

      {error && (
        <div className='error-message'>
          <h3>오류 발생</h3>
          <p>{error}</p>
        </div>
      )}
    </>
  );
}

export default InsertPage;
