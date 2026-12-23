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

	@Override
	protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException ex,
			HttpHeaders headers, HttpStatusCode status, WebRequest request) {
		List<ValidationError> errors = ex.getAllErrors().stream().map(this::toValidationError).toList();
		ex.getBody().setProperty("errors", errors);
		return handleExceptionInternal(ex, null, headers, status, request);
	}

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

	@ExceptionHandler(Exception.class)
	ResponseEntity<Object> handleUnexpected(Exception ex, WebRequest request) {
		HttpStatus status = HttpStatus.INTERNAL_SERVER_ERROR;
		ProblemDetail body = ProblemDetail.forStatusAndDetail(status, "An unexpected error occurred.");
		return handleExceptionInternal(ex, body, new HttpHeaders(), status, request);
	}

	@Override
	protected ResponseEntity<Object> handleExceptionInternal(Exception ex, Object body, HttpHeaders headers,
			HttpStatusCode status, WebRequest request) {
		if (status.is5xxServerError()) {
			log.error("요청 처리 중 서버 오류: {}", request.getDescription(false), ex);
		}
		return super.handleExceptionInternal(ex, body, headers, status, request);
	}

	private ValidationError toValidationError(ParameterValidationResult result, MessageSourceResolvable error) {
		if (error instanceof ObjectError objectError) {
			return toValidationError(objectError);
		}
		return new ValidationError(result.getMethodParameter().getParameterName(), error.getDefaultMessage());
	}

	private ValidationError toValidationError(ObjectError error) {
		if (error instanceof FieldError fieldError) {
			// 타입 변환 실패의 기본 메시지에는 내부 클래스명이 들어 있어 그대로 내보내지 않는다.
			String message = fieldError.isBindingFailure() ? "형식이 올바르지 않습니다" : fieldError.getDefaultMessage();
			return new ValidationError(fieldError.getField(), message);
		}
		return new ValidationError(error.getObjectName(), error.getDefaultMessage());
	}

	record ValidationError(String field, String message) {
	}

}
