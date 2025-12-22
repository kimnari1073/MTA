package com.example.meta.service;

import com.example.meta.dao.CodeMapper;
import com.example.meta.dto.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CodeService {

    @Autowired
    private CodeMapper mapper;

    public List<selectCodeIdListOutputDto> selectCodeIdList(){
        List<selectCodeIdListOutputDto> result = mapper.selectCodeIdList();

        return result;

    }

    public List<selectCodeOutputDto> selectCodeId(selectCodeInputDto input){
        List<selectCodeOutputDto> result = mapper.selectCodeId(input);

        return result;

    }

}
