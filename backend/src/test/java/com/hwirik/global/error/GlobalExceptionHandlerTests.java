package com.hwirik.global.error;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ActiveProfiles("test")
@WebMvcTest(GlobalExceptionHandlerTests.TestController.class)
@Import(GlobalExceptionHandlerTests.TestController.class)
class GlobalExceptionHandlerTests {

	@Autowired
	MockMvc mockMvc;

	@Test
	void 본문_검증에_실패하면_필드별_오류를_반환한다() throws Exception {
		expectProblem(post("/test/body").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"\"}"), 400)
			.andExpect(jsonPath("$.errors.length()").value(1))
			.andExpect(jsonPath("$.errors[0].field").value("name"))
			.andExpect(jsonPath("$.errors[0].message").value("이름은 필수입니다"));
	}

	@Test
	void 파라미터_검증에_실패하면_파라미터별_오류를_반환한다() throws Exception {
		expectProblem(get("/test/param").param("size", "11"), 400)
			.andExpect(jsonPath("$.errors.length()").value(1))
			.andExpect(jsonPath("$.errors[0].field").value("size"))
			.andExpect(jsonPath("$.errors[0].message").value("10 이하여야 합니다"));
	}

	@Test
	void 바인딩_타입이_다르면_내부_클래스명을_노출하지_않는다() throws Exception {
		expectProblem(get("/test/model").param("count", "abc"), 400)
			.andExpect(jsonPath("$.errors[0].field").value("count"))
			.andExpect(jsonPath("$.errors[0].message").value("형식이 올바르지 않습니다"))
			.andExpect(content().string(not(containsString("java."))));
	}

	@Test
	void JSON을_읽을_수_없으면_파싱_오류를_노출하지_않는다() throws Exception {
		expectProblem(post("/test/body").contentType(MediaType.APPLICATION_JSON).content("{broken"), 400)
			.andExpect(content().string(not(containsString("broken"))))
			.andExpect(content().string(not(containsString("jackson"))));
	}

	@Test
	void 파라미터_타입이_다르면_400을_반환한다() throws Exception {
		expectProblem(get("/test/param").param("size", "abc"), 400)
			.andExpect(content().string(not(containsString("java."))));
	}

	@Test
	void 없는_경로는_404를_반환한다() throws Exception {
		expectProblem(get("/test/none"), 404);
	}

	@Test
	void 예상하지_못한_오류는_내부_정보를_노출하지_않는다() throws Exception {
		expectProblem(get("/test/unexpected"), 500)
			.andExpect(jsonPath("$.detail").value("An unexpected error occurred."))
			.andExpect(content().string(not(containsString("secret"))))
			.andExpect(content().string(not(containsString("IllegalStateException"))))
			.andExpect(jsonPath("$.trace").doesNotExist());
	}

	private ResultActions expectProblem(MockHttpServletRequestBuilder request, int status) throws Exception {
		return mockMvc.perform(request)
			.andExpect(status().is(status))
			.andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
			.andExpect(jsonPath("$.status").value(status))
			.andExpect(jsonPath("$.title").isNotEmpty());
	}

	@RestController
	static class TestController {

		@PostMapping("/test/body")
		void body(@Valid @RequestBody BodyRequest request) {
		}

		@GetMapping("/test/param")
		void param(@RequestParam @Max(value = 10, message = "10 이하여야 합니다") int size) {
		}

		@GetMapping("/test/model")
		void model(@Valid ModelRequest request) {
		}

		@GetMapping("/test/unexpected")
		void unexpected() {
			throw new IllegalStateException("secret");
		}

	}

	record BodyRequest(@NotBlank(message = "이름은 필수입니다") String name) {
	}

	record ModelRequest(Integer count) {
	}

}
