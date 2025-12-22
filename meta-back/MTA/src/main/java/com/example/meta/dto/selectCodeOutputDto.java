package com.example.meta.dto;

import lombok.*;

@Getter
@Setter
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class selectCodeOutputDto {
    private String CODE_ID;
    private String CODE;
    private String CODE_NAME;
}
