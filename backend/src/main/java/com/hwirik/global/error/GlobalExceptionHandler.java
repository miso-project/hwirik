package com.hwirik.global.error;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.MessageSourceResolvable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.validation.ObjectError;
import org.springframework.validation.method.ParameterValidationResult;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

/**
 * 모든 예외 응답을 ProblemDetail로 통일한다. Spring MVC 예외는 부모 클래스가 처리한다.
 */
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

	private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

	/**
	 * 요청 본문처럼 객체로 받은 값({@code @Valid})의 검증 실패를 처리한다. 어떤 필드가 왜 틀렸는지 {@code errors}에 담는다.
	 */
	@Override
	protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException ex,
			HttpHeaders headers, HttpStatusCode status, WebRequest request) {
		List<ValidationError> errors = ex.getAllErrors().stream().map(this::toValidationError).toList();
		ex.getBody().setProperty("errors", errors);
		return handleExceptionInternal(ex, null, headers, status, request);
	}

	/**
	 * 컨트롤러 메서드의 파라미터에 직접 붙인 제약({@code @Min}, {@code @NotBlank} 등)의 검증 실패를 처리한다.
	 */
	@Override
	protected ResponseEntity<Object> handleHandlerMethodValidationException(HandlerMethodValidationException ex,
			HttpHeaders headers, HttpStatusCode status, WebRequest request) {
		// 반환값 검증 실패는 서버 오류이므로 내용을 응답에 담지 않는다.
		if (!ex.isForReturnValue()) {
			List<ValidationError> errors = ex.getParameterValidationResults().stream()
				.flatMap(result -> result.getResolvableErrors().stream().map(error -> toValidationError(result, error)))
				.toList();
			ex.getBody().setProperty("errors", errors);
		}
		return handleExceptionInternal(ex, null, headers, status, request);
	}

	/**
	 * 로그인하지 않은 요청을 401로 응답한다. 화면은 401을 받으면 로그인 화면으로 보낸다.
	 */
	@ExceptionHandler(AuthenticationException.class)
	ResponseEntity<Object> handleAuthentication(AuthenticationException ex, WebRequest request) {
		return handleSecurity(ex, HttpStatus.UNAUTHORIZED, "로그인이 필요합니다", request);
	}

	/**
	 * 로그인은 했지만 권한이 없거나, CSRF 토큰이 맞지 않는 요청을 403으로 응답한다.
	 */
	@ExceptionHandler(AccessDeniedException.class)
	ResponseEntity<Object> handleAccessDenied(AccessDeniedException ex, WebRequest request) {
		return handleSecurity(ex, HttpStatus.FORBIDDEN, "권한이 없습니다", request);
	}

	/**
	 * 인증 예외의 메시지는 내부 내용이라 내보내지 않고, 고정된 문구로 응답한다.
	 */
	private ResponseEntity<Object> handleSecurity(Exception ex, HttpStatus status, String detail, WebRequest request) {
		return handleExceptionInternal(ex, ProblemDetail.forStatusAndDetail(status, detail), new HttpHeaders(), status,
				request);
	}

	/**
	 * 다른 곳에서 처리하지 않은 모든 예외를 500으로 응답한다. 내부 정보가 새지 않도록 고정된 문구만 내보낸다.
	 */
	@ExceptionHandler(Exception.class)
	ResponseEntity<Object> handleUnexpected(Exception ex, WebRequest request) {
		HttpStatus status = HttpStatus.INTERNAL_SERVER_ERROR;
		ProblemDetail body = ProblemDetail.forStatusAndDetail(status, "An unexpected error occurred.");
		return handleExceptionInternal(ex, body, new HttpHeaders(), status, request);
	}

	/**
	 * 이 클래스와 부모 클래스의 예외 처리가 마지막에 거치는 공통 지점이다. 5xx일 때만 원인을 로그로 남긴다.
	 */
	@Override
	protected ResponseEntity<Object> handleExceptionInternal(Exception ex, Object body, HttpHeaders headers,
			HttpStatusCode status, WebRequest request) {
		if (status.is5xxServerError()) {
			log.error("요청 처리 중 서버 오류: {}", request.getDescription(false), ex);
		}
		return super.handleExceptionInternal(ex, body, headers, status, request);
	}

	/**
	 * 파라미터 검증 오류를 응답 형식으로 바꾼다. 객체 안의 필드 오류가 아니면 파라미터 이름을 {@code field}로 쓴다.
	 */
	private ValidationError toValidationError(ParameterValidationResult result, MessageSourceResolvable error) {
		if (error instanceof ObjectError objectError) {
			return toValidationError(objectError);
		}
		return new ValidationError(result.getMethodParameter().getParameterName(), error.getDefaultMessage());
	}

	/**
	 * 객체 검증 오류를 응답 형식으로 바꾼다. 특정 필드의 오류가 아니면 객체 이름을 {@code field}로 쓴다.
	 */
	private ValidationError toValidationError(ObjectError error) {
		if (error instanceof FieldError fieldError) {
			// 타입 변환 실패의 기본 메시지에는 내부 클래스명이 들어 있어 그대로 내보내지 않는다.
			String message = fieldError.isBindingFailure() ? "형식이 올바르지 않습니다" : fieldError.getDefaultMessage();
			return new ValidationError(fieldError.getField(), message);
		}
		return new ValidationError(error.getObjectName(), error.getDefaultMessage());
	}

	/**
	 * 응답의 {@code errors}에 들어가는 항목 하나.
	 */
	record ValidationError(String field, String message) {
	}

}
