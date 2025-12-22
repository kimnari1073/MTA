# React REST API 연동 프로젝트

Spring Boot 백엔드와 연동되는 React 화면입니다.

## 프로젝트 구조

```
meta-front/
├── src/
│   ├── App.tsx           # 메인 컴포넌트
│   ├── App.css           # 스타일
│   ├── main.tsx          # 진입점
│   └── index.css         # 글로벌 스타일
├── index.html            # HTML 템플릿
├── package.json          # 프로젝트 설정
├── vite.config.ts        # Vite 설정
└── tsconfig.json         # TypeScript 설정
```

## 기능

- **데이터 추가 (INSERT)** - POST 요청으로 새로운 데이터 추가
- **데이터 수정 (UPDATE)** - PUT 요청으로 데이터 수정
- **데이터 삭제 (DELETE)** - DELETE 요청으로 데이터 삭제
- **데이터 조회 (SELECT)** - GET 요청으로 데이터 조회

## 설치 및 실행

1. 의존성 설치:

```bash
npm install
```

2. 개발 서버 시작:

```bash
npm run dev
```

3. 빌드:

```bash
npm run build
```

## API 설정

Spring Boot 백엔드의 URL을 수정하려면 `src/App.tsx`에서 다음 부분을 변경하세요:

```typescript
const API_BASE_URL = 'http://localhost:8080'; // 여기를 수정
```

## API 엔드포인트

- `POST /insert` - 데이터 추가
- `PUT /update` - 데이터 수정
- `DELETE /delete` - 데이터 삭제
- `GET /select` - 데이터 조회

## CORS 설정

만약 CORS 오류가 발생하면, Spring Boot에서 다음과 같이 설정해야 합니다:

```java
@Configuration
public class CorsConfig {
    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/**")
                        .allowedOrigins("http://localhost:5173")
                        .allowedMethods("GET", "POST", "PUT", "DELETE")
                        .allowedHeaders("*");
            }
        };
    }
}
```
