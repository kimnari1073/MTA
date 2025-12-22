package com.example.meta.controller;

import com.example.meta.dao.CodeMapper;
import com.example.meta.dto.*;
import com.example.meta.service.CodeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
public class CodeController {

    @Autowired
    private CodeService codeService;

    @GetMapping("/select/CodeIdList")
    public ResponseEntity<?> selectCodeIdList(){
        List<selectCodeIdListOutputDto> result =  codeService.selectCodeIdList();
        return ResponseEntity.ok(result);
    }

    @GetMapping("/select/{CODE_ID}")
    public ResponseEntity<?> selectCodeId(@PathVariable("CODE_ID") String input ){
        selectCodeInputDto inputDto = new selectCodeInputDto(input);
        List<selectCodeOutputDto> result = codeService.selectCodeId(inputDto);
        return ResponseEntity.ok(result);
    }

}
