package com.example.meta.dao;

import com.example.meta.dto.*;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

@Mapper
public interface CodeMapper {

    List<selectCodeIdListOutputDto> selectCodeIdList();
    List<selectCodeOutputDto> selectCodeId(selectCodeInputDto input);

}
